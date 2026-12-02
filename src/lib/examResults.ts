import { normExam } from "@/lib/semesters";

export const EXAM_TYPE_OPTIONS = [
  { value: "internal", label: "Internal" },
  { value: "midterm", label: "Midterm" },
  { value: "endterm", label: "Endterm" },
  { value: "practical", label: "Practical" },
  { value: "viva", label: "Viva" },
  { value: "sessional1", label: "Sessional 1" },
  { value: "sessional2", label: "Sessional 2" },
  { value: "put", label: "PUT" },
  { value: "semester", label: "Semester" },
] as const;

const EXAM_LABELS: Record<string, string> = Object.fromEntries(
  EXAM_TYPE_OPTIONS.map(({ value, label }) => [value, label]),
);

export const examTypeLabel = (value: string) => {
  const normalized = normExam(value);
  return EXAM_LABELS[normalized.toLowerCase()] ?? normalized;
};

export const isValidExamMark = (mark: number, maximum: number) =>
  Number.isFinite(mark) && Number.isFinite(maximum) && maximum > 0 && mark >= 0 && mark <= maximum;

export const isValidPassingMark = (passing: number, maximum: number) =>
  Number.isFinite(passing) && Number.isFinite(maximum) && maximum > 0 && passing >= 0 && passing <= maximum;

export const defaultAcademicYear = (date = new Date()) => {
  const year = date.getFullYear();
  return `${year}-${String(year + 1).slice(-2)}`;
};