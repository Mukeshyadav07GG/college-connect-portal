# Roadmap

## CampusConnect advanced ERP modules — staged delivery
- [ ] Module 1 — Examination & Results: schedules, assigned-faculty marks entry, admin publication, student schedule/results
- [ ] Module 2 — Fee management enhancements
- [ ] Module 3 — Centralized notifications
- [ ] Module 4 — Placement and internships
- [ ] Module 5 — Hostel management enhancements
- [ ] Module 6 — Library management
- [ ] Module 7 — AI student assistant

Target 2 — AI Student Assistant is the current step; other modules remain planned.

## Current build — Target 2: AI Student Assistant
- [ ] Secure student-only text chat with live RLS-scoped ERP context
- [x] Floating robot launcher, glass drawer, quick prompts, and typing effect (preview replies only)
- [ ] Connect real AI responses and authenticated, RLS-scoped ERP data
- [ ] Verify live AI/ERP requests and responsive student preview

## Done — Batch 1 (verified in preview)
- [x] Mobile navbar: Dashboard icon next to theme/logout + "Go to Dashboard" at top of hamburger drawer (Navbar.tsx)
- [x] Login greeting: "Welcome back, {full_name}! 👋" (Login.tsx, LoginModal.tsx)
- [x] Student profile photo: shows avatar if set, camera button to upload, trash to remove (Profile.tsx)
- [x] Session (e.g. 2023 - 2027) & Active Session (e.g. 2026 - 2027): new profile columns + admin Add/Edit User dialogs + edge function admin-create-user

## Batch 2 — pending user go-ahead
- [ ] Sem change → student sees only new sem data (Result + AttendanceHistory need subject/semester filtering)
- [ ] Faculty ERP semester selector in Subjects, My Students, Assignments, Results, Attendance
- [ ] Campus Life cards → 4-image popup per facility + admin upload (facility_images table + campus-images bucket + admin page)
- [ ] Hostel gallery: exactly 4 images (2x2 grid)
- [ ] Later: real data feed (clear demo data, feed real students/faculty/subjects/timetable)
