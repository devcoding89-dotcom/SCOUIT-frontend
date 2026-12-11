# STOICS EDUCATIONAL INSTITUTE AND SERVICES

A public website and centre workspace for STOICS EDUCATIONAL INSTITUTE AND
SERVICES. Workspace access requires a verified sign-in; unauthenticated demo
workspaces and sample business records are disabled.

## Requirements

- Node.js 20.9 or later (Node.js 24 LTS is recommended)
- npm

## Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

- `/` — Public homepage
- `/about` — About Stoics and Director profile
- `/departments` — Ten departments; only approved department content is linked
- `/departments/academic-and-tutorial-services`
- `/departments/language-literacy-and-communication-centre`
- `/departments/online-education`
- `/admissions` — Admissions information and inactive enquiry preview
- `/contact` — Official contact details and inactive enquiry preview
- `/privacy-policy` — Policy placeholder
- `/child-safeguarding` — Policy placeholder
- `/admin` — Centre overview using authenticated centre records
- `/admin/students`, `/admin/teachers`, `/admin/classes`
- `/admin/attendance`, `/admin/timetable`, `/admin/fees`
- `/admin/announcements`, `/admin/subscription`, `/admin/profile`, `/admin/settings`
- `/student` and `/student/*` — Authenticated student workspace
- `/teacher` and `/teacher/*` — Authenticated teacher workspace
- `/sign-in` — centre-specific sign-in page for this deployment
- `/api/auth/*` — Server-side authentication BFF route handlers

The sign-in page is centre-specific and requires the server-side `CENTRE_SLUG`
environment setting for this deployment. The backend also requires that
centre's configured `login_origin` to match the trusted request origin.

Unconfirmed department information, Director credentials, and policy text are
clearly marked as pending. The other seven department details are not
published.

## Checks

```bash
npm run lint
npm run build
```

## Architecture notes

This frontend is separate from the central NestJS backend and shared Supabase
database. Authenticated workspaces call the central backend through server-side
Route Handler proxies; the browser never connects directly to Supabase. Live
workspace reads include roster, classes, timetable, attendance, announcements,
fees, activities, and materials where the role is authorized. Admin actions
are limited to operations implemented by the backend. The frontend does not
process payments; fee records are not payment confirmations. Unsupported
profile, settings, StudyMate, and assignment-submission features are shown as
unavailable rather than simulated. The backend
must derive and validate centre membership and permissions from the
authenticated user; frontend-provided centre identifiers are never
authorization proof. Do not place server secrets in this frontend.

Authentication uses server-only Route Handlers at `/api/auth/*`. The BFF
stores the application-session secret and one-time login challenge reference in
HttpOnly, SameSite=Strict cookies. It returns the CSRF token to the browser for
in-memory use and signs backend calls using the existing BFF HMAC protocol.
Session bootstrap exposes the verified profile, centre and role to dashboard
chrome; a role is requested only if the backend indicates that the account has
multiple roles in this centre. The browser does not choose or submit a centre
identifier as proof of authorization.

The Next.js server runtime requires `CENTRE_SLUG`, `STOICS_BACKEND_API_URL`,
`AUTH_TRUSTED_ORIGINS`, `BFF_HMAC_KEY_ID`, `BFF_HMAC_SECRET`, and
`AUTH_EDGE_IP_HMAC_SECRET`. Configure them only in server-side environment
storage, never as `NEXT_PUBLIC_*` values. The edge key must be base64-encoded
and decode to at least 32 bytes. The BFF HMAC key pair and trusted-origin list
must match the backend.

The Next.js 16 `src/proxy.ts` runs on the Node.js runtime for the login and
challenge routes. It takes the single client IP supplied in Vercel's
`x-forwarded-for` header, rejects missing, invalid, or comma-separated values,
removes incoming `x-stoics-edge-*` headers, and signs fresh client-IP metadata
using `AUTH_EDGE_IP_HMAC_SECRET`. The signature is lowercase hex HMAC-SHA256
over `stoics-edge-ip-v1\n<timestamp>\n<canonical-client-ip>`. The BFF
independently checks the generated IP, timestamp, and signature; the signing
key remains server-only.

For local development only, requests whose host is `localhost` or a loopback
address use the fixed client IP `127.0.0.1`. Other requests require a valid
forwarded IP and fail closed if it is unavailable. Vercel must receive browser
traffic directly for its overwritten `x-forwarded-for` value to identify the
public client reliably; if another proxy is placed in front of Vercel, Vercel
may report that proxy's IP instead.

Tutorial College remains a separate application and is not part of this
project.
