import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { AlertCircle, Award, Check, Send } from "lucide-react";
import { examTypeLabel, isValidExamMark } from "@/lib/examResults";
import { semLabel } from "@/lib/semesters";

interface ExamOption {
  id: string;
  title: string;
  exam_type: string;
  branch: string;
  semester: string;
  subject_code: string;
  exam_date: string;
  max_marks: number;
  status: "draft" | "scheduled" | "cancelled" | "completed";
}

interface StudentRow {
  user_id: string;
  full_name: string;
  roll_number: string | null;
}

interface ResultRow {
  id: string;
  student_id: string;
  exam_id: string | null;
  marks: number;
  remarks: string | null;
  publication_status: "draft" | "submitted" | "published";
}

interface EntryValue { marks: string; remarks: string; }

export const ResultUpload = () => {
  const { role } = useAuth();
  const isAdmin = role === "admin";
  const [exams, setExams] = useState<ExamOption[]>([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [values, setValues] = useState<Record<string, EntryValue>>({});
  const [loadingExams, setLoadingExams] = useState(true);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [busyStudent, setBusyStudent] = useState<string | null>(null);

  const selectedExam = useMemo(() => exams.find((exam) => exam.id === selectedExamId) ?? null, [exams, selectedExamId]);

  useEffect(() => {
    let active = true;
    supabase.from("exams").select("*").order("exam_date", { ascending: true }).then(({ data, error }) => {
      if (!active) return;
      if (error) toast.error(error.message);
      const available = (data ?? []) as ExamOption[];
      setExams(available);
      setSelectedExamId((current) => current || available[0]?.id || "");
      setLoadingExams(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selectedExam) {
      setStudents([]);
      setResults([]);
      setValues({});
      return;
    }
    let active = true;
    setLoadingRoster(true);
    Promise.all([
      supabase.from("profiles").select("user_id,full_name,roll_number")
        .eq("branch", selectedExam.branch).eq("semester", selectedExam.semester).order("roll_number"),
      supabase.from("results").select("id,student_id,exam_id,marks,remarks,publication_status")
        .eq("exam_id", selectedExam.id),
    ]).then(([studentResponse, resultResponse]) => {
      if (!active) return;
      if (studentResponse.error) toast.error(studentResponse.error.message);
      if (resultResponse.error) toast.error(resultResponse.error.message);
      const roster = (studentResponse.data ?? []) as StudentRow[];
      const resultRows = (resultResponse.data ?? []) as ResultRow[];
      setStudents(roster);
      setResults(resultRows);
      setValues(Object.fromEntries(roster.map((student) => {
        const existing = resultRows.find((result) => result.student_id === student.user_id);
        return [student.user_id, { marks: existing ? String(existing.marks) : "", remarks: existing?.remarks ?? "" }];
      })));
      setLoadingRoster(false);
    });
    return () => { active = false; };
  }, [selectedExam]);

  const existingResult = (studentId: string) => results.find((result) => result.student_id === studentId);

  const saveResult = async (student: StudentRow, nextStatus: "draft" | "submitted" | "published") => {
    if (!selectedExam) return;
    const value = values[student.user_id] ?? { marks: "", remarks: "" };
    const mark = Number(value.marks);
    if (!value.marks.trim() || !isValidExamMark(mark, Number(selectedExam.max_marks))) {
      toast.error(`Enter marks from 0 to ${selectedExam.max_marks}`);
      return;
    }
    setBusyStudent(student.user_id);
    const existing = existingResult(student.user_id);
    const payload = {
      student_id: student.user_id,
      subject_code: selectedExam.subject_code,
      exam_type: selectedExam.exam_type,
      exam_id: selectedExam.id,
      marks: mark,
      max_marks: Number(selectedExam.max_marks),
      remarks: value.remarks.trim() || null,
      publication_status: nextStatus,
    };
    const response = existing
      ? await supabase.from("results").update(payload).eq("id", existing.id)
      : await supabase.from("results").insert(payload);
    setBusyStudent(null);
    if (response.error) { toast.error(response.error.message); return; }
    toast.success(nextStatus === "published" ? "Result published" : nextStatus === "submitted" ? "Marks submitted for review" : "Draft saved");
    const { data, error } = await supabase.from("results").select("id,student_id,exam_id,marks,remarks,publication_status").eq("exam_id", selectedExam.id);
    if (error) toast.error(error.message);
    const updatedResults = (data ?? []) as ResultRow[];
    setResults(updatedResults);
  };

  const canEnterMarks = selectedExam !== null && selectedExam.status !== "draft" && selectedExam.status !== "cancelled";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold"><Award className="h-6 w-6 text-primary" /> {isAdmin ? "Results & Publication" : "Marks Entry"}</h1>
        <p className="text-sm text-muted-foreground">Review marks by examination and semester</p>
      </div>

      <div className="max-w-2xl space-y-2">
        <Label>Examination</Label>
        <Select value={selectedExamId} onValueChange={setSelectedExamId} disabled={loadingExams || exams.length === 0}>
          <SelectTrigger><SelectValue placeholder={loadingExams ? "Loading examinations…" : "Choose an examination"} /></SelectTrigger>
          <SelectContent>
            {exams.map((exam) => <SelectItem key={exam.id} value={exam.id}>{exam.title} · {exam.subject_code} · {semLabel(exam.semester)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {!loadingExams && exams.length === 0 ? (
        <Card className="p-8 text-center">
          <AlertCircle className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          <p className="font-medium">No examinations available</p>
          {isAdmin && <p className="mt-1 text-sm text-muted-foreground">Create an examination schedule before entering marks.</p>}
        </Card>
      ) : selectedExam && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3 text-sm">
            <div><span className="font-semibold">{selectedExam.subject_code}</span><span className="text-muted-foreground"> · {examTypeLabel(selectedExam.exam_type)} · {semLabel(selectedExam.semester)} · {selectedExam.branch}</span></div>
            <div className="flex items-center gap-2"><span className="text-muted-foreground">Maximum {selectedExam.max_marks}</span><Badge variant={selectedExam.status === "scheduled" ? "default" : selectedExam.status === "cancelled" ? "destructive" : "secondary"}>{selectedExam.status}</Badge></div>
          </div>

          {selectedExam.status === "draft" || selectedExam.status === "cancelled" ? (
            <Card className="flex items-center gap-3 p-4 text-sm text-muted-foreground"><AlertCircle className="h-5 w-5 shrink-0" /> Marks cannot be entered until this exam is scheduled.</Card>
          ) : loadingRoster ? <Card className="p-8 text-center text-sm text-muted-foreground">Loading students…</Card> : students.length === 0 ? (
            <Card className="p-8 text-center text-sm text-muted-foreground">No students found for this branch and semester.</Card>
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-sm">
                  <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                    <tr><th className="p-3 font-medium">Student</th><th className="w-36 p-3 font-medium">Marks / {selectedExam.max_marks}</th><th className="p-3 font-medium">Remarks</th><th className="w-32 p-3 font-medium">Status</th><th className="p-3 font-medium">Action</th></tr>
                  </thead>
                  <tbody>
                    {students.map((student) => {
                      const result = existingResult(student.user_id);
                      const value = values[student.user_id] ?? { marks: "", remarks: "" };
                      const locked = !isAdmin && result?.publication_status === "published";
                      const busy = busyStudent === student.user_id;
                      const updateValue = (key: keyof EntryValue, next: string) => setValues((current) => ({
                        ...current, [student.user_id]: { ...value, [key]: next },
                      }));
                      return (
                        <tr key={student.user_id} className="border-b align-middle last:border-0">
                          <td className="p-3"><div className="font-medium">{student.full_name}</div><div className="font-mono text-xs text-muted-foreground">{student.roll_number ?? "—"}</div></td>
                          <td className="p-3"><Input aria-label={`Marks for ${student.full_name}`} type="number" min="0" max={selectedExam.max_marks} value={value.marks} disabled={locked || busy || !canEnterMarks} onChange={(e) => updateValue("marks", e.target.value)} /></td>
                          <td className="p-3"><Input aria-label={`Remarks for ${student.full_name}`} value={value.remarks} disabled={locked || busy || !canEnterMarks} onChange={(e) => updateValue("remarks", e.target.value)} placeholder="Optional" /></td>
                          <td className="p-3"><Badge variant={result?.publication_status === "published" ? "default" : result?.publication_status === "submitted" ? "secondary" : "outline"}>{result?.publication_status ?? "not entered"}</Badge></td>
                          <td className="p-3"><div className="flex flex-wrap gap-1">
                            {isAdmin ? (
                              <>
                                <Button size="sm" variant="outline" disabled={locked || busy || !canEnterMarks} onClick={() => void saveResult(student, "draft")}>Save draft</Button>
                                {result?.publication_status === "published" ? (
                                  <Button size="sm" variant="secondary" disabled={busy} onClick={() => void saveResult(student, "submitted")}>Unpublish</Button>
                                ) : (
                                  <Button size="sm" disabled={busy || !canEnterMarks} onClick={() => void saveResult(student, "published")}><Check className="mr-1 h-3.5 w-3.5" /> Publish</Button>
                                )}
                              </>
                            ) : (
                              <>
                                <Button size="sm" variant="outline" disabled={locked || busy || !canEnterMarks} onClick={() => void saveResult(student, "draft")}>Save draft</Button>
                                <Button size="sm" disabled={locked || busy || !canEnterMarks} onClick={() => void saveResult(student, "submitted")}><Send className="mr-1 h-3.5 w-3.5" /> Submit</Button>
                              </>
                            )}
                          </div></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
};