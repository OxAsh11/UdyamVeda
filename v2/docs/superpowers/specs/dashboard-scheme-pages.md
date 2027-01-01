# Dashboard Scheme Pages UI Spec

## Goal

Reproduce the reference workspace navigation and provide modular dashboard surfaces for Dashboard, Government schemes, Grants & innovation, Loans & subsidies, and State support in `UdyamVedaNewSite`.

## Scope

- Keep the existing dashboard shell and make its sidebar expose the requested destinations.
- Add dashboard routes for each requested catalog view and render the existing scheme listing with its existing URL filters.
- Include the workspace label, Scheme discovery panel, India · public catalog descriptor, and Browse all schemes link in the shared shell.
- Preserve existing Supabase reads, scheme facts, filters, pagination, and public detail routes.
- Do not copy or add authentication, applications, eligibility decisions, account actions, or any other backend/business behavior from the reference.
- Do not edit `C:\git_projects\UdyamVeda`.

## Acceptance

- `/dashboard`, `/dashboard/schemes`, `/dashboard/grants`, `/dashboard/loans`, and `/dashboard/state-support` render inside the same responsive workspace shell.
- Each route has a distinct visible page heading and the expected existing catalog filter.
- The sidebar and workspace panel link to those routes and mark the active destination.
- Existing scheme listing and detail routes keep working.
- At mobile width, the navigation remains usable without horizontal overflow.
