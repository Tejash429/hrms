# HRMS Enhancement Plan

## Context

The HRMS project is functionally complete with all core features working. This plan addresses:
1. **Bug: 409 "Duplicate value for loginId"** when creating employees — the `loginId` field in `user.model.ts` has `unique: true, sparse: true`, but MongoDB sparse indexes can still conflict when Mongoose explicitly stores `undefined`/`null` values in some drivers.
2. **Bug: No pointer cursor on buttons** — the shadcn/ui `Button` component lacks `cursor-pointer` in its base styles.
3. **Eight feature enhancements** from the "What's NOT Done" list.

## Bug Fixes

### 1. loginId 409 Error
**Root cause:** When `User.create()` is called in `POST /api/employee`, `loginId` is not passed. Mongoose may include the field as `undefined` in the document. While MongoDB's sparse unique index should skip `null`/missing fields, some Mongoose/MongoDB version combinations explicitly write the field as `null`, causing duplicate key errors on the second employee creation.

**Fix:** Remove `loginId` field from `user.model.ts` entirely — it's only used in `login/route.ts` as an alternative login identifier, but no code ever *sets* it (register doesn't set it, employee creation doesn't set it). It's dead schema. The login route's `loginId` branch becomes a no-op since no user ever has one set. Clean up login route to remove the `loginId` branch.

**Files:**
- `models/user.model.ts` — remove `loginId` field from schema
- `app/api/auth/login/route.ts` — remove `loginId` logic, only support email login

### 2. Button Cursor
**Fix:** Add `cursor-pointer` to the button's base cva class string in `components/ui/button.tsx`.

**File:** `components/ui/button.tsx`

## Feature Enhancements

### 3. Dark Mode Toggle
`next-themes` is already installed. `globals.css` already has `.dark` CSS variables. The `Sonner` component already calls `useTheme()`.

**Approach:**
- Wrap `<html>` with `<ThemeProvider>` from `next-themes` in `app/layout.tsx`
- Add `suppressHydrationWarning` to `<html>` tag
- Create a `ThemeToggle` component (Sun/Moon icon button using `useTheme()`)
- Add the toggle to `components/layout/topbar.tsx` (next to notifications bell)

**Files:**
- `app/layout.tsx` — add ThemeProvider wrapper
- `components/theme-toggle.tsx` — new component
- `components/layout/topbar.tsx` — add ThemeToggle

### 4. CSV Export
Add export buttons to Employees and Attendance pages. Client-side CSV generation (no library needed — just construct CSV string and trigger download via Blob URL).

**Approach:**
- Create a `lib/csv.ts` utility with a generic `downloadCSV(data, columns, filename)` function
- Add "Export CSV" button to employees page (exports currently filtered data)
- Add "Export CSV" button to attendance page (exports current date's records)

**Files:**
- `lib/csv.ts` — new utility
- `app/(dashboard)/employees/page.tsx` — add export button
- `app/(dashboard)/attendance/page.tsx` — add export button

### 5. Role-Based UI Visibility
Currently all nav items show for all users. EMPLOYEE role should only see: Dashboard, Attendance (own only), Leaves (own only), Announcements. ADMIN/HR should see everything.

**Approach:**
- Add `roles` array to each nav item in `sidebar.tsx`
- Filter nav items by `user.role` from `useAuth()`
- In employee/department/announcement pages, conditionally hide create/edit/delete actions for EMPLOYEE role
- In topbar, conditionally hide admin-only items

**Files:**
- `components/layout/sidebar.tsx` — add role filtering to nav items
- `app/(dashboard)/employees/page.tsx` — hide add/terminate for EMPLOYEE
- `app/(dashboard)/departments/page.tsx` — hide add/edit/delete for EMPLOYEE
- `app/(dashboard)/announcements/page.tsx` — hide create for EMPLOYEE
- `app/(dashboard)/leaves/page.tsx` — hide approve/reject for EMPLOYEE
- `app/(dashboard)/settings/page.tsx` — hide Company tab for EMPLOYEE

### 6. Dashboard Charts (Recharts)
`recharts` is already installed. `components/ui/chart.tsx` (shadcn chart wrapper) already exists. The dashboard stats API already returns `weeklyAttendance` and `departmentStats` aggregation data.

**Approach:**
- Add a weekly attendance bar chart (7-day attendance count)
- Add a department distribution pie/donut chart
- Use the existing `ChartContainer`, `ChartTooltip`, `ChartTooltipContent` from `components/ui/chart.tsx`
- Place charts in the dashboard page below the stats cards, in a 2-column grid

**Files:**
- `app/(dashboard)/page.tsx` — add chart section with BarChart and PieChart

### 7. react-hook-form + Zod Validation
Currently forms use manual `useState` + inline validation. Migrate key forms to `react-hook-form` + `zod`. Both libraries are already in `package.json`.

**Scope:** Focus on the most impactful forms:
- Login form
- Register form
- Create Employee dialog
- Apply Leave dialog
- Create Department dialog

**Approach per form:**
- Define a Zod schema (e.g., `createEmployeeSchema`)
- Use `useForm()` with `zodResolver`
- Replace manual `formData` state with `register()` / `control` bindings
- Replace manual validation checks with schema validation
- Form errors shown inline under each field

Note: Zod v4 is installed (`"zod": "^4.3.5"`). Import from `zod` as `import { z } from "zod"`. The resolver needs `@hookform/resolvers` package — latest version supports Zod v4. Use `zodResolver` from `@hookform/resolvers/zod`.

**Files:**
- `lib/validations/auth.ts` — login & register schemas (new)
- `lib/validations/employee.ts` — create employee schema (new)
- `lib/validations/leave.ts` — apply leave schema (new)
- `lib/validations/department.ts` — create department schema (new)
- `app/(auth)/login/page.tsx` — refactor to RHF
- `app/(auth)/register/page.tsx` — refactor to RHF
- `app/(dashboard)/employees/page.tsx` — refactor create dialog to RHF
- `app/(dashboard)/leaves/page.tsx` — refactor apply dialog to RHF
- `app/(dashboard)/departments/page.tsx` — refactor create dialog to RHF

**New dependency:** `@hookform/resolvers` (for `zodResolver`)

### 8. Designation CRUD Page
Model exists (`models/designation.model.ts`) but no API routes or UI page.

**Approach:**
- Create API routes: `app/api/designation/route.ts` (GET, POST) and `app/api/designation/[id]/route.ts` (PUT, DELETE)
- Create React Query hook: `hooks/use-designations.ts`
- Create page: `app/(dashboard)/designations/page.tsx` — card grid similar to departments, with CRUD dialog
- Add nav item in sidebar for Designations (under Departments or as separate item)
- Filter designations by department optionally

**Files:**
- `app/api/designation/route.ts` — new (GET list, POST create)
- `app/api/designation/[id]/route.ts` — new (PUT update, DELETE soft-delete)
- `hooks/use-designations.ts` — new
- `app/(dashboard)/designations/page.tsx` — new page
- `components/layout/sidebar.tsx` — add nav item

### 9. Cleanup: Remove Unused next-auth
`next-auth` is in `package.json` but never imported. Remove it.

**Action:** `npm uninstall next-auth`

### 10. Cleanup: Add @types/bcryptjs
Missing from devDependencies. Currently no build error but could surface.

**Action:** `npm i -D @types/bcryptjs`

## Reuse

| Existing Code | Path | Reuse For |
|---|---|---|
| `ChartContainer`, `ChartTooltip`, `ChartTooltipContent` | `components/ui/chart.tsx` | Dashboard charts |
| `useAuth()` hook with `user.role` | `context/auth-context.tsx` | Role-based UI visibility |
| Existing React Query hooks | `hooks/use-*.ts` | CSV export (read from query cache) |
| `api` axios client | `lib/api.ts` | All new API calls |
| `getAuthUser()` | `lib/auth.ts` | New designation API routes |
| `cn()` utility | `lib/utils.ts` | All new components |
| Department page pattern | `app/(dashboard)/departments/page.tsx` | Designation page (same card grid + dialog CRUD) |
| Department API pattern | `app/api/department/route.ts` | Designation API routes |

## Implementation Order

- [ ] **Step 1: Bug fixes** — loginId schema removal, login route cleanup, button cursor
- [ ] **Step 2: Package cleanup** — uninstall next-auth, install @types/bcryptjs, install @hookform/resolvers
- [ ] **Step 3: Dark mode** — ThemeProvider, ThemeToggle, topbar integration
- [ ] **Step 4: Role-based UI** — sidebar filtering, page-level action hiding
- [ ] **Step 5: Dashboard charts** — weekly attendance bar chart, department pie chart
- [ ] **Step 6: CSV export** — utility + export buttons on employees and attendance
- [ ] **Step 7: Zod schemas + RHF forms** — validation schemas, refactor 5 forms
- [ ] **Step 8: Designation CRUD** — API routes, hook, page, sidebar nav
- [ ] **Step 9: Final build verification** — `npx next build` must pass clean

## Verification

1. `npx next build` — zero errors, zero warnings
2. Manual testing:
   - Register new admin → login → create employees (verify no 409 loginId error)
   - Verify pointer cursor on all buttons
   - Toggle dark mode, verify all pages render correctly in both themes
   - Login as EMPLOYEE role → verify sidebar shows only allowed items
   - Dashboard → verify charts render with data
   - Employees page → export CSV, verify downloaded file
   - Create employee/leave/department using new validated forms → verify inline errors
   - Designations page → CRUD operations work
