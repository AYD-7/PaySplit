# Tool choice

This write-up distinguishes configured tools from future plans. It is not a claim that planned services are integrated.

| Tool | What it is and does here | Why / cost and limits | State |
| --- | --- | --- | --- |
| Node.js | JavaScript runtime for both apps | Free and open source; requires a supported local version | Configured |
| TypeScript | Typed JavaScript used by web and API | Improves editor feedback; compiles to JavaScript | Configured |
| pnpm | Package manager and workspace runner | Free; lockfile keeps installs consistent | Configured |
| Next.js and React | Web framework and UI library | Free and open source; current page is still starter content | Configured |
| Tailwind CSS | Utility-based styling | Free; installed in web app | Configured |
| shadcn/ui | Copy-in UI component system | Planned; not installed or configured | Planned |
| NestJS | Modular server framework | Free and open source; API starter exists | Configured |
| Prisma 7 | TypeScript database toolkit | Free OSS ORM; schema has no product models yet | Configured |
| PostgreSQL | Relational database | Free OSS; schema and connection still need validation | Configured as target |
| Supabase and Supabase Auth | Hosted Postgres and authentication service | Free tier subject to current limits; no auth integration verified | Planned |
| Paystack sandbox | Test payment service | Sandbox capabilities and account eligibility must be verified | Planned |
| Dojah sandbox | Candidate Nigerian KYC service | NIN/BVN and liveness availability must be verified | Planned |
| Resend | Transactional email service | Free tier subject to current limits; not configured | Planned |
| Sentry | Error monitoring | Free tier subject to current limits; not configured | Planned |
| Vitest and Supertest | API test runner and HTTP test client | Open-source tools already in API workspace; tests are starter coverage | Configured |
| Playwright | Browser automation | Not installed; could cover key user journeys later | Planned |
| Git and GitHub | Source control and hosting | Git configured locally; no remote/deployment verified | Git configured; GitHub planned |
| Vercel and Render | Planned web and API hosting | Free tiers can change; no live deployment exists | Planned |
| Postman | API development client | Not confirmed in use | Not listed as used |

No paid dependency has been added in this milestone. Provider tiers and sandbox terms may change and must be checked before integration.
