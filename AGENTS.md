# Architecture rules

- Use the single generated Lovable Cloud client for authentication, records, uploads, and functions; `src/lib/backend.ts` is only a compatibility export, never an alternate Django client.
- Keep roles and branch assignments in protected `public.user_roles`, not profiles, editable metadata, browser storage, or hardcoded credentials; unassigned users have no farm access.
- Cloud module access must use authenticated role- and branch-scoped RLS; never restore the earlier permissive legacy policies. Private document access must validate the record's branch and file ownership.
- Farm calendar uses Cloud records; linked assets and inventory must match the event branch through server validation before access is enabled.
- Cloud recovery uses its validated recovery session and the current public HashRouter reset page; never accept Django uid/token links or treat an ordinary sign-in as recovery.
- Farm advice verifies the Cloud JWT and protected role/branch assignment before any model call; browser-submitted identity or branch context cannot authorize requests.
- Farm advice sends only manually submitted observations to streaming AI Gateway Responses and persists terminal access blocks in a service-only table; clear blocks only after service access is restored and the owner requests recovery.
