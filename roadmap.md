# SQLite local delivery

- [x] Adapt the existing Django package to SQLite and seed the requested local administrator.
- [x] Return the Django-connected React source with local setup instructions (FarmIQ_SQLite_Local.zip).
- [x] Verify SQLite migrations, 20 server tests, 24 React tests, types/build, and real administrator sign-in plus reload.

# Selected security fixes

# Cloud-only operation

- [x] Replace the Django module client with the single Cloud client; remove online/local Django controls.
- [x] Switch email sign-in, account creation, recovery, calendar queries, and advice authentication to Cloud.
- [x] Add fail-closed role resolution and clear cached farm records on account changes (27 frontend tests passed).
- [ ] Restore authenticated Cloud module access with protected roles and branch isolation — Cloud is still starting; schema queries unavailable.
- [ ] Configure Google and Sign in with Lovable — provider setup stopped while Cloud was unavailable.
- [ ] Assign the owner administrator access — confirmed henrymrinda@gmail.com; requires healthy Cloud and an existing Cloud account.
- [ ] Verify live Cloud sign-in, saved records, recovery delivery and uploads — requires healthy Cloud, applied access rules, and an authorized account.
- [ ] Add service-only advice availability table and deploy the Cloud-authenticated advice function — requires healthy Cloud.

# Selected security fixes

- [x] Review only the requested findings and confirm Django handles records and uploads.
- [x] Enable known-leaked password checks for Cloud-managed accounts.
- [x] Remove the selected legacy Cloud table and document access policies without changing Django access or avatar policies.
- [x] Verify effective access restrictions and update only the selected findings (11 database checks, 23 existing tests, and a fresh security scan passed).

# Password recovery

# Farm calendar

- [x] Add branch-scoped calendar with planting, harvesting, maintenance, and resource links.
- [x] Extend the downloadable Django package with calendar storage and server-side branch validation.
- [x] Test scheduling, editing, resource isolation, and desktop/mobile presentation.
- [ ] Add and verify Cloud calendar storage with linked-resource branch validation — replaces local Django installation.


- [x] Add Forgot password and public reset form using existing Django accounts.
- [x] Update downloadable Django server with email recovery endpoints and setup instructions.
- [x] Test token security, password update, and sign-in; check preview navigation.
- [ ] Verify Cloud recovery delivery — replaces Django SMTP configuration.

# Farm advice

- [x] Add manager-only crop/livestock advice page and navigation.
- [x] Add authenticated streaming AI Gateway function and safety guidance.
- [x] Test access rules, input validation, and streamed response handling.
- [ ] Verify live Cloud-authenticated advice flow — requires role assignments, service-only availability table and function deployment.