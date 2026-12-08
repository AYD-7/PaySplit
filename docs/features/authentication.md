# Authentication

The web app supports Supabase email sign-up, sign-in, email verification callback, password recovery, and password update. The API validates bearer tokens with Supabase on every protected request and synchronizes a local user record. Admin authorization is not exposed through an admin interface, and configured project redirect URLs still need to be verified in deployment.
