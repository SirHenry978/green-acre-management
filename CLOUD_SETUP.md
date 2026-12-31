# FarmIQ Cloud-only operation

The React app now calls Lovable Cloud for email/password accounts, password recovery, records and uploads. No Django process, MySQL installation, or server-address selector is needed. Running the frontend locally still connects to Cloud; it is not an offline database.

## Pending hosted configuration

The hosted Cloud backend was still starting during this change. Queries and social-provider setup failed while it was unavailable. Before claiming the migration is ready:

1. Confirm that Cloud is healthy and inspect its live schema and policies again.
2. Create a protected `user_roles` table with role and branch assignments. Grant users read access only to their own assignments and give only established administrators permission to administer accounts. Never let a new user choose an administrator role.
3. Add the missing core tables needed by shared reference stores, and the Cloud calendar table. Restore module access only with authenticated role/branch policies and linked-record validation. The earlier locked legacy tables remain locked, not publicly readable.
4. Enable Google and Sign in with Lovable once provider configuration succeeds. Email/password is already enabled; confirmation remains required for new email accounts.
5. Assign henrymrinda@gmail.com the administrator role after verifying that the Cloud account exists. Existing Django passwords and records have not been imported.
6. Apply the service-only AI availability table and deploy the updated Farm Advice function, which now verifies Cloud accounts rather than Django tokens.
7. Check real sign-in, one saved branch record, cross-branch rejection, calendar links, uploads, and password recovery email delivery.

The frontend deliberately refuses farm access when a role is missing or a non-admin has no branch. Authenticated Cloud accounts do not automatically become administrators.

## Local frontend

Use the project's normal `bun install` and `bun run dev` commands with its generated Cloud environment settings. Cloud credentials are not Django credentials. No offline synchronization or local-to-Cloud data import is included.
