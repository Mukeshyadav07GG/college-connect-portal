import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { SEMESTERS, semLabel, subjectSem } from "@/lib/semesters";
import { defaultAcademicYear, EXAM_TYPE_OPTIONS, examTypeLabel, isValidPassingMark } from "@/lib/examResults";

interface SubjectOption {
  code: string;
  name: string;
  semester: string | null;
  branch: string | null;
}

interface ExamRow {
  id: string;
  title: string;
  exam_type: string;
  branch: string;
  semester: string;
  academic_year: string;
  subject_code: string;
  exam_date: string;
  start_time: string | null;
  end_time: string | null;
  max_marks: number;
  passing_marks: number;
  status: "draft" | "scheduled" | "cancelled" | "completed";
}

interface ExamForm {
  title: string;
  exam_type: string;
  semester: string;
  subject_code: string;
  academic_year: string;
  exam_date: string;
  start_time: string;
  end_time: string;
  max_marks: string;
  passing_marks: string;
  status: ExamRow["status"];
}

const emptyForm = (): ExamForm => ({
  title: "",
  exam_type: "sessional1",
  semester: "I",
  subject_code: "",
  academic_year: defaultAcademicYear(),
  exam_date: "",
  start_time: "",
  end_time: "",
  max_marks: "100",
  passing_marks: "40",
  status: "scheduled",
});

const statusVariant = (status: ExamRow["status"]) => {
  if (status === "scheduled") return "default";
  if (status === "completed") return "secondary";
  if (status === "cancelled") return "destructive";
  return "outline";
};

const formatDate = (value: string) => new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "short", year: "numeric",
}).format(new Date(`${value}T00:00:00`));

export const ExamsAdmin = () => {
  const { user, profile } = useAuth();
  const [exams, setExams] = useState<ExamRow[]>([]);
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [resultCounts, setResultCounts] = useState<Record<string, number>>({});
  const [form, setForm] = useState<ExamForm>(emptyForm);
  const [editing, setEditing] = useState<ExamRow | null>(null);
  const [open, setOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const refresh = async () => {
    setLoading(true);
    const [examResponse, subjectResponse, resultResponse] = await Promise.all([
      supabase.from("exams").select("*").order("exam_date", { ascending: true }),
      supabase.from("subjects").select("code,name,semester,branch").order("code"),
      supabase.from("results").select("exam_id").not("exam_id", "is", null),
    ]);
    if (examResponse.error) toast.error(examResponse.error.message);
    if (subjectResponse.error) toast.error(subjectResponse.error.message);
    setExams((examResponse.data ?? []) as ExamRow[]);
    setSubjects((subjectResponse.data ?? []) as SubjectOption[]);
    const counts: Record<string, number> = {};
    (resultResponse.data ?? []).forEach((row) => {
      if (row.exam_id) counts[row.exam_id] = (counts[row.exam_id] ?? 0) + 1;
    });
    setResultCounts(counts);
    setLoading(false);
  };

  useEffect(() => { void refresh(); }, []);

  const availableSubjects = useMemo(
    () => subjects.filter((subject) => subjectSem(subject) === form.semester),
    [subjects, form.semester],
  );
  const selectedSubject = subjects.find((subject) => subject.code === form.subject_code);
  const visibleExams = exams.filter((exam) => statusFilter === "all" || exam.status === statusFilter);

  const resetForm = () => { setEditing(null); setForm(emptyForm()); };
  const startEdit = (exam: ExamRow) => {
    setEditing(exam);
    setForm({
      title: exam.title,
      exam_type: exam.exam_type,
      semester: exam.semester,
      subject_code: exam.subject_code,
      academic_year: exam.academic_year,
      exam_date: exam.exam_date,
      start_time: exam.start_time ?? "",
      end_time: exam.end_time ?? "",
      max_marks: String(exam.max_marks),
      passing_marks: String(exam.passing_marks),
      status: exam.status,
    });
    setOpen(true);
  };

  const submit = async () => {
    const maximum = Number(form.max_marks);
    const passing = Number(form.passing_marks);
    if (!form.title.trim() || !form.academic_year.trim() || !form.exam_date || !selectedSubject) {
      toast.error("Exam title, subject, academic year and date are required");
      return;
    }
    if (!isValidPassingMark(passing, maximum)) {
      toast.error("Passing marks must be between zero and the maximum marks");
      return;
    }
    if (form.start_time && form.end_time && form.end_time <= form.start_time) {
      toast.error("End time must be after start time");
      return;
    }
    const branch = selectedSubject.branch ?? profile?.branch;
    if (!branch) {
      toast.error("The selected subject does not have a branch assigned");
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      exam_type: form.exam_type,
      branch,
      semester: form.semester,
      academic_year: form.academic_year.trim(),
      subject_code: form.subject_code,
      exam_date: form.exam_date,
      start_time: form.start_time || null,
      end_time: form.end_time || null,
      max_marks: maximum,
      passing_marks: passing,
      status: form.status,
      created_by: user?.id ?? null,
    };
    const response = editing
      ? await supabase.from("exams").update(payload).eq("id", editing.id)
      : await supabase.from("exams").insert(payload);
    setSaving(false);
    if (response.error) { toast.error(response.error.message); return; }
    toast.success(editing ? "Exam updated" : "Exam scheduled");
    setOpen(false);
    resetForm();
    await refresh();
  };

  const removeExam = async (exam: ExamRow) => {
    if ((resultCounts[exam.id] ?? 0) > 0) return;
    if (!window.confirm(`Delete “${exam.title}”?`)) return;
    const { error } = await supabase.from("exams").delete().eq("id", exam.id);
    if (error) toast.error(error.message);
    else { toast.success("Exam deleted"); await refresh(); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold"><CalendarDays className="h-6 w-6 text-primary" /> Examinations</h1>
          <p className="text-sm text-muted-foreground">Schedule and manage semester examinations</p>
        </div>
        <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) resetForm(); }}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}><Plus className="mr-2 h-4 w-4" /> Add exam</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
            <DialogHeader><DialogTitle>{editing ? "Edit examination" : "Schedule examination"}</DialogTitle></DialogHeader>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><Label>Exam title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Data Structures Midterm" /></div>
              <div>
                <Label>Exam type</Label>
                <Select value={form.exam_type} onValueChange={(value) => setForm({ ...form, exam_type: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{EXAM_TYPE_OPTIONS.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Semester</Label>
                <Select value={form.semester} onValueChange={(value) => setForm({ ...form, semester: value, subject_code: "" })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{SEMESTERS.map((semester) => <SelectItem key={semester} value={semester}>{semLabel(semester)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Subject</Label>
                <Select value={form.subject_code} onValueChange={(value) => setForm({ ...form, subject_code: value })}>
                  <SelectTrigger><SelectValue placeholder="Choose a subject" /></SelectTrigger>
                  <SelectContent>{availableSubjects.map((subject) => <SelectItem key={subject.code} value={subject.code}>{subject.code} — {subject.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Branch</Label><Input value={selectedSubject?.branch ?? profile?.branch ?? ""} readOnly placeholder="Set on subject" /></div>
              <div><Label>Academic year</Label><Input value={form.academic_year} onChange={(e) => setForm({ ...form, academic_year: e.target.value })} placeholder="2026-27" /></div>
              <div><Label>Exam date</Label><Input type="date" value={form.exam_date} onChange={(e) => setForm({ ...form, exam_date: e.target.value })} /></div>
              <div><Label>Start time (optional)</Label><Input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} /></div>
              <div><Label>End time (optional)</Label><Input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Maximum marks</Label><Input type="number" min="1" value={form.max_marks} onChange={(e) => setForm({ ...form, max_marks: e.target.value })} /></div>
                <div><Label>Passing marks</Label><Input type="number" min="0" value={form.passing_marks} onChange={(e) => setForm({ ...form, passing_marks: e.target.value })} /></div>
              </div>
              <div>
                <Label>Schedule status</Label>
                <Select value={form.status} onValueChange={(value: ExamRow["status"]) => setForm({ ...form, status: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem><SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="sm:col-span-2" onClick={submit} disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Create exam"}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Filter exams by status">
        {["all", "scheduled", "draft", "completed", "cancelled"].map((status) => (
          <Button key={status} size="sm" variant={statusFilter === status ? "default" : "outline"} onClick={() => setStatusFilter(status)}>
            {status === "all" ? "All" : status[0].toUpperCase() + status.slice(1)}
          </Button>
        ))}
      </div>

      <Card className="overflow-hidden">
        {loading ? <p className="p-8 text-center text-sm text-muted-foreground">Loading examinations…</p> : visibleExams.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted-foreground">No examinations match this view.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                <tr><th className="p-3 font-medium">Examination</th><th className="p-3 font-medium">Subject</th><th className="p-3 font-medium">Date</th><th className="p-3 font-medium">Semester</th><th className="p-3 font-medium">Marks</th><th className="p-3 font-medium">Status</th><th className="p-3 font-medium">Results</th><th className="p-3" /></tr>
              </thead>
              <tbody>
                {visibleExams.map((exam) => (
                  <tr key={exam.id} className="border-b last:border-0">
                    <td className="p-3"><div className="font-medium">{exam.title}</div><div className="text-xs text-muted-foreground">{examTypeLabel(exam.exam_type)} · {exam.academic_year}</div></td>
                    <td className="p-3"><span className="font-mono text-xs">{exam.subject_code}</span><div className="text-xs text-muted-foreground">{exam.branch}</div></td>
                    <td className="p-3 whitespace-nowrap">{formatDate(exam.exam_date)}{exam.start_time && <div className="text-xs text-muted-foreground">{exam.start_time.slice(0, 5)}{exam.end_time ? `–${exam.end_time.slice(0, 5)}` : ""}</div>}</td>
                    <td className="p-3 whitespace-nowrap">{semLabel(exam.semester)}</td>
                    <td className="p-3 whitespace-nowrap">{exam.passing_marks} / {exam.max_marks}</td>
                    <td className="p-3"><Badge variant={statusVariant(exam.status)}>{exam.status}</Badge></td>
                    <td className="p-3">{resultCounts[exam.id] ?? 0}</td>
                    <td className="p-3"><div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" title="Edit examination" aria-label={`Edit ${exam.title}`} onClick={() => startEdit(exam)}><Pencil className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" title="Delete examination" aria-label={`Delete ${exam.title}`} disabled={(resultCounts[exam.id] ?? 0) > 0} onClick={() => void removeExam(exam)}><Trash2 className="h-4 w-4" /></Button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};