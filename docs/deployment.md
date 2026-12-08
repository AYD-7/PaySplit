# Deployment

The intended free-tier route is Vercel for the web app, Render for the API, and Supabase for PostgreSQL/Auth. These are planned choices; no deployment has been created or verified.

Before deployment, configure private environment variables in each host, allow only the deployed web origin through CORS, run the build commands, apply only reviewed migrations, verify health and database connectivity, and test API-to-web connectivity. Use sandbox credentials only. Record live URLs and deployment date here only after they have been checked.
