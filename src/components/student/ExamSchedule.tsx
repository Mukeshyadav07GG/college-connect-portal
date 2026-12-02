import { useEffect, useState } from "react";
import { CalendarDays, Clock3, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { semLabel } from "@/lib/semesters";
import { examTypeLabel } from "@/lib/examResults";
import { toast } from "sonner";

interface ExamScheduleRow {
  id: string;
  title: string;
  exam_type: string;
  subject_code: string;
  branch: string;
  semester: string;
  academic_year: string;
  exam_date: string;
  start_time: string | null;
  end_time: string | null;
  max_marks: number;
  status: "draft" | "scheduled" | "cancelled" | "completed";
}

const formatDate = (value: string) => new Intl.DateTimeFormat("en-IN", {
  weekday: "short", day: "numeric", month: "long", year: "numeric",
}).format(new Date(`${value}T00:00:00`));

export const ExamSchedule = () => {
  const { user, profile } = useAuth();
  const [exams, setExams] = useState<ExamScheduleRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    supabase.from("exams").select("*").order("exam_date", { ascending: true }).then(({ data, error }) => {
      if (!active) return;
      if (error) toast.error(error.message);
      setExams((data ?? []) as ExamScheduleRow[]);
      setLoading(false);
    });
    return () => { active = false; };
  }, [user]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold"><CalendarDays className="h-6 w-6 text-primary" /> Examination Schedule</h1>
        <p className="mt-1 text-sm text-muted-foreground">{profile?.branch ?? "Branch not set"} · {profile?.semester ? semLabel(profile.semester) : "Semester not set"}</p>
      </div>
      {loading ? <Card className="p-8 text-center text-sm text-muted-foreground">Loading schedule…</Card> : exams.length === 0 ? (
        <Card className="p-10 text-center">
          <CalendarDays className="mx-auto mb-3 h-9 w-9 text-muted-foreground/50" />
          <p className="font-medium">No examinations scheduled</p>
          <p className="mt-1 text-sm text-muted-foreground">Your semester schedule will appear here when it is published.</p>
        </Card>
      ) : (
        <div className="divide-y divide-border border-y border-border">
          {exams.map((exam) => (
            <article key={exam.id} className="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{exam.title}</h2>
                  <Badge variant={exam.status === "cancelled" ? "destructive" : exam.status === "completed" ? "secondary" : "default"}>{exam.status}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{examTypeLabel(exam.exam_type)} · {exam.subject_code} · {exam.academic_year}</p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{formatDate(exam.exam_date)}</span>
                  {exam.start_time && <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{exam.start_time.slice(0, 5)}{exam.end_time ? `–${exam.end_time.slice(0, 5)}` : ""}</span>}
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{exam.branch} · {semLabel(exam.semester)}</span>
                </div>
              </div>
              <div className="text-sm sm:text-right"><span className="text-muted-foreground">Maximum marks </span><span className="font-semibold">{exam.max_marks}</span></div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};