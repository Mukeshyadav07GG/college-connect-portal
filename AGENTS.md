# AGENTS.md

- Students/faculty can set their own photo only when none exists (DB trigger `prevent_privileged_profile_changes` enforces it); only admins change/remove photos — keeps photos under admin control.
- Avatar uploads must NOT use `upsert: true` on the storage client — storage upsert fails RLS with "new row violates row-level security policy" even inside the user's own folder; upload paths are timestamped so they are unique anyway.
- Exam-type values are stored lowercase (`sessional1`, `sessional2`, `put`, `semester`); always normalize through `normExam()` from `src/lib/semesters.ts` before matching UI card names (Sessional 1 / Sessional 2 / PUT / Semester).
- Timetable day names are stored as full names (`Monday`…`Saturday`); always match through `normDay()`.
- Examination schedules live in `public.exams`, while marks stay in `public.results`; database row-level policies enforce exam visibility, assigned-subject faculty access, and published-only student results.
- Student AI requests run only in `supabase/functions/student-assistant`; validate the caller's JWT and student role, then query with the caller-authenticated client and RLS instead of accepting a client-supplied student ID.
- Keep the student AI launcher and chat UI in `StudentAiAssistant`; its frontend preview must not imply live AI or ERP data until the secured function is connected.
