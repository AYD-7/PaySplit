# Tool choices

This table distinguishes tools used by the application from planned hosting and external services.

| Tool                         | Role in the project                                       | Current state                                                                                          |
| ---------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Node.js, TypeScript, pnpm    | Runtime, application language, and workspace management   | Configured; pnpm 11.24.0 is pinned                                                                     |
| Next.js, React, Tailwind CSS | Web UI and styling                                        | Application implemented; build and lint configured                                                     |
| NestJS, Express              | Modular HTTP API                                          | API routes and services implemented                                                                    |
| Supabase Auth                | Registration, sessions, and API identity verification     | Client and server integration implemented; project deployment settings are environment-specific        |
| PostgreSQL, Prisma 7         | Relational persistence, schema, and migrations            | Product schema and migration history implemented                                                       |
| Vitest, Supertest            | API unit and service-level integration testing            | Configured; provider calls use fixtures/mocks                                                          |
| Oxlint, ESLint, Prettier     | Static analysis and consistent source formatting          | Configured                                                                                             |
| Paystack                     | Test-mode collection account and transfer adapter         | Implemented but no real sandbox round trip verified; signing-secret setup awaits provider confirmation |
| Dojah                        | Sandbox KYC adapter                                       | Code and fixture tests present; account registration unavailable and provider round trip unverified    |
| NestJS Observe               | API instrumentation                                       | Integrated but not linked to an account                                                                |
| Vercel, Render               | Proposed frontend and API hosting                         | Planned; no deployment has been created or verified                                                    |
| Resend, Sentry, Playwright   | Potential email, error-monitoring, and browser-test tools | Not integrated                                                                                         |

The current choices preserve the existing monorepo and keep financial calculations independent from
provider APIs. Free tiers, provider terms, and sandbox capabilities must be checked with each
vendor; no pricing assumption here is a deployment guarantee.
