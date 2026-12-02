CREATE TABLE public.exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  exam_type text NOT NULL,
  branch text NOT NULL,
  semester text NOT NULL,
  academic_year text NOT NULL,
  subject_code text NOT NULL,
  exam_date date NOT NULL,
  start_time time,
  end_time time,
  max_marks numeric NOT NULL DEFAULT 100 CHECK (max_marks > 0),
  passing_marks numeric NOT NULL DEFAULT 40 CHECK (passing_marks >= 0 AND passing_marks <= max_marks),
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('draft', 'scheduled', 'cancelled', 'completed')),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exams TO authenticated;
GRANT ALL ON public.exams TO service_role;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;

CREATE INDEX exams_branch_semester_date_idx ON public.exams (branch, semester, exam_date);
CREATE INDEX exams_subject_date_idx ON public.exams (subject_code, exam_date);
CREATE TRIGGER exams_updated_at BEFORE UPDATE ON public.exams
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.results
  ADD COLUMN exam_id uuid REFERENCES public.exams(id) ON DELETE RESTRICT,
  ADD COLUMN remarks text,
  ADD COLUMN publication_status text NOT NULL DEFAULT 'published' CHECK (publication_status IN ('draft', 'submitted', 'published')),
  ADD COLUMN entered_by uuid,
  ADD COLUMN submitted_at timestamptz,
  ADD COLUMN published_at timestamptz;
CREATE UNIQUE INDEX results_student_exam_unique ON public.results (student_id, exam_id) WHERE exam_id IS NOT NULL;
CREATE INDEX results_exam_status_idx ON public.results (exam_id, publication_status);

CREATE TABLE public.result_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  result_id uuid NOT NULL REFERENCES public.results(id) ON DELETE RESTRICT,
  actor_id uuid,
  action text NOT NULL CHECK (action IN ('created', 'marks_updated', 'submitted', 'published', 'unpublished', 'status_changed')),
  old_marks numeric,
  new_marks numeric,
  old_status text,
  new_status text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.result_audit_log TO authenticated;
GRANT ALL ON public.result_audit_log TO service_role;
ALTER TABLE public.result_audit_log ENABLE ROW LEVEL SECURITY;
CREATE INDEX result_audit_result_created_idx ON public.result_audit_log (result_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.normalize_faculty_name(_name text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path TO public
AS $$
  SELECT regexp_replace(
    regexp_replace(lower(trim(COALESCE(_name, ''))), '^(mr|mrs|ms|miss|dr|prof|er)\.?[[:space:]]+', '', 'i'),
    '\m([[:alpha:]]+)[[:space:]]+\1\M', '\1', 'g'
  );
$$;
REVOKE ALL ON FUNCTION public.normalize_faculty_name(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.normalize_faculty_name(text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.can_manage_subject(_subject_code text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO public
AS $$
  SELECT public.has_role(auth.uid(), 'admin'::public.app_role)
    OR (
      public.has_role(auth.uid(), 'faculty'::public.app_role)
      AND EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.user_id = auth.uid()
          AND (
            EXISTS (
              SELECT 1 FROM public.subjects s
              WHERE upper(s.code) = upper(_subject_code)
                AND public.normalize_faculty_name(s.faculty_name) = public.normalize_faculty_name(p.full_name)
            )
            OR EXISTS (
              SELECT 1
              FROM public.faculty f
              WHERE public.normalize_faculty_name(f.name) = public.normalize_faculty_name(p.full_name)
                AND EXISTS (
                  SELECT 1
                  FROM unnest(COALESCE(f.subjects, ARRAY[]::text[])) AS assigned(value)
                  WHERE upper(_subject_code) = ANY(regexp_split_to_array(upper(assigned.value), '[,[:space:]]+'))
                )
            )
          )
      )
    );
$$;
REVOKE ALL ON FUNCTION public.can_manage_subject(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_subject(text) TO authenticated, service_role;

CREATE POLICY "Admins manage exams" ON public.exams
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Assigned faculty view exams" ON public.exams
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'faculty'::public.app_role) AND public.can_manage_subject(subject_code));
CREATE POLICY "Students view matching exam schedules" ON public.exams
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'student'::public.app_role)
    AND status <> 'draft'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = auth.uid()
        AND p.semester = exams.semester
        AND p.branch = exams.branch
    )
  );

DROP POLICY IF EXISTS "Faculty/admin manage results" ON public.results;
DROP POLICY IF EXISTS "Faculty/admin view all results" ON public.results;
DROP POLICY IF EXISTS "Students view own results" ON public.results;
CREATE POLICY "Admins manage all results" ON public.results
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Faculty view assigned subject results" ON public.results
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'faculty'::public.app_role) AND public.can_manage_subject(subject_code));
CREATE POLICY "Faculty enter assigned exam marks" ON public.results
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'faculty'::public.app_role)
    AND exam_id IS NOT NULL
    AND publication_status IN ('draft', 'submitted')
    AND public.can_manage_subject(subject_code)
  );
CREATE POLICY "Faculty update un published assigned marks" ON public.results
  FOR UPDATE TO authenticated
  USING (
    public.has_role(auth.uid(), 'faculty'::public.app_role)
    AND exam_id IS NOT NULL
    AND publication_status IN ('draft', 'submitted')
    AND public.can_manage_subject(subject_code)
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'faculty'::public.app_role)
    AND exam_id IS NOT NULL
    AND publication_status IN ('draft', 'submitted')
    AND public.can_manage_subject(subject_code)
  );
CREATE POLICY "Students view own published results" ON public.results
  FOR SELECT TO authenticated
  USING (auth.uid() = student_id AND publication_status = 'published');

CREATE POLICY "Admins view result audit history" ON public.result_audit_log
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Faculty view assigned result audit history" ON public.result_audit_log
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'faculty'::public.app_role)
    AND EXISTS (
      SELECT 1 FROM public.results r
      WHERE r.id = result_audit_log.result_id
        AND public.can_manage_subject(r.subject_code)
    )
  );

CREATE OR REPLACE FUNCTION public.validate_exam_result()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
DECLARE
  _exam public.exams%ROWTYPE;
BEGIN
  IF NEW.exam_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT * INTO _exam FROM public.exams WHERE id = NEW.exam_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Exam not found';
  END IF;
  IF NEW.subject_code <> _exam.subject_code THEN
    RAISE EXCEPTION 'Result subject must match the selected exam';
  END IF;
  IF _exam.status IN ('draft', 'cancelled') THEN
    RAISE EXCEPTION 'Marks cannot be entered for a draft or cancelled exam';
  END IF;
  IF NEW.marks < 0 OR NEW.marks > _exam.max_marks THEN
    RAISE EXCEPTION 'Marks must be between 0 and the exam maximum (%)', _exam.max_marks;
  END IF;
  NEW.max_marks := _exam.max_marks;
  NEW.exam_type := _exam.exam_type;
  IF NEW.publication_status = 'published' AND NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Only an administrator can publish results';
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.entered_by := auth.uid();
    IF NEW.publication_status = 'submitted' THEN
      NEW.submitted_at := now();
    END IF;
  ELSE
    NEW.entered_by := OLD.entered_by;
    IF NEW.publication_status = 'submitted' AND OLD.publication_status <> 'submitted' THEN
      NEW.submitted_at := now();
    END IF;
  END IF;
  IF NEW.publication_status = 'published' AND (TG_OP = 'INSERT' OR OLD.publication_status <> 'published') THEN
    NEW.published_at := now();
  ELSIF NEW.publication_status <> 'published' THEN
    NEW.published_at := NULL;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.validate_exam_result() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.validate_exam_result() TO authenticated, service_role;
CREATE TRIGGER validate_exam_result_before_write
  BEFORE INSERT OR UPDATE ON public.results
  FOR EACH ROW EXECUTE FUNCTION public.validate_exam_result();

CREATE OR REPLACE FUNCTION public.audit_exam_result()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
DECLARE
  _action text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    _action := CASE NEW.publication_status
      WHEN 'published' THEN 'published'
      WHEN 'submitted' THEN 'submitted'
      ELSE 'created'
    END;
    INSERT INTO public.result_audit_log (result_id, actor_id, action, new_marks, new_status)
    VALUES (NEW.id, auth.uid(), _action, NEW.marks, NEW.publication_status);
    RETURN NEW;
  END IF;

  IF OLD.marks IS DISTINCT FROM NEW.marks OR OLD.max_marks IS DISTINCT FROM NEW.max_marks OR OLD.remarks IS DISTINCT FROM NEW.remarks THEN
    INSERT INTO public.result_audit_log (result_id, actor_id, action, old_marks, new_marks, old_status, new_status)
    VALUES (NEW.id, auth.uid(), 'marks_updated', OLD.marks, NEW.marks, OLD.publication_status, NEW.publication_status);
  END IF;
  IF OLD.publication_status IS DISTINCT FROM NEW.publication_status THEN
    _action := CASE
      WHEN NEW.publication_status = 'published' THEN 'published'
      WHEN OLD.publication_status = 'published' THEN 'unpublished'
      WHEN NEW.publication_status = 'submitted' THEN 'submitted'
      ELSE 'status_changed'
    END;
    INSERT INTO public.result_audit_log (result_id, actor_id, action, old_marks, new_marks, old_status, new_status)
    VALUES (NEW.id, auth.uid(), _action, OLD.marks, NEW.marks, OLD.publication_status, NEW.publication_status);
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.audit_exam_result() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.audit_exam_result() TO authenticated, service_role;
CREATE TRIGGER audit_exam_result_after_write
  AFTER INSERT OR UPDATE ON public.results
  FOR EACH ROW EXECUTE FUNCTION public.audit_exam_result();