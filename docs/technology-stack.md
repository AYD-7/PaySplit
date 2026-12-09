# Technology stack

| Technology                                 | Use in PaySplit                             | Current state                                                                          |
| ------------------------------------------ | ------------------------------------------- | -------------------------------------------------------------------------------------- |
| Node.js 24+ and TypeScript                 | Runtime and application language            | Configured in the workspace                                                            |
| pnpm 11                                    | Monorepo package manager                    | Version 11.24.0 is pinned                                                              |
| Next.js 16, React 19, Tailwind CSS 4       | Browser application and styling             | Production build and lint configured                                                   |
| NestJS 12, Express platform                | Modular HTTP API                            | Production build configured; raw request bodies enabled for webhook verification       |
| Supabase Auth                              | User sign-in and access-token verification  | Integration implemented; deployment keys and project settings are environment-specific |
| PostgreSQL, Prisma 7, `@prisma/adapter-pg` | Persistence and migrations                  | Schema and migrations are present; inspect each database's applied migration history   |
| Vitest                                     | API unit and service-integration tests      | Configured; tests use fixtures/mocks for providers                                     |
| Oxlint, ESLint, Prettier                   | API lint, web lint, shared formatting       | Configured through app dependencies and root Prettier rules                            |
| Paystack                                   | Test-mode collection accounts and transfers | Adapter implemented; no real sandbox round trip verified                               |
| Dojah                                      | Sandbox KYC widget and result adapter       | Adapter implemented; account setup unavailable and no provider test completed          |
| NestJS Observe                             | API instrumentation                         | Module included; link keys are optional and not supplied in the example environment    |
| Vercel, Render                             | Proposed web and API hosts                  | No deployment configuration or live deployment verified                                |

No shadcn/ui, Resend, Sentry, or Playwright integration is configured. Email delivery, browser
automation, and production provider support remain outside the implemented stack. See
[tool choice](submission/tool-choice.md) for the assessment rationale.
