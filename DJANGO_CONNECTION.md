# Online and local Django connection

On the sign-in page, select **Connection**, choose **Online** or **Local**, enter the Django server's origin (no `/api/` suffix), test it, then save.

- **Online:** use the public HTTPS address where your Django server is hosted. Your online server address has not been supplied yet.
- **Local:** the default is `http://127.0.0.1:8000`. Start the Django package on your own computer. On another device on the same network, use the server computer's private IP, such as `http://192.168.1.20:8000`; bind Django to `0.0.0.0:8000` and configure the firewall and allowed hosts appropriately. Do not expose the development server to the public internet.
- Choices are saved in this browser. Changing servers signs you out and reloads the app; sign in with the account on the selected Django server. Existing `VITE_API_BASE_URL` remains the default when no browser choice is saved.
- Both modes use Django authentication, permissions, branch isolation, data endpoints, and uploads. Legacy Cloud business-table access remains closed. This does not create Cloud accounts or migrate records.

## Server requirements

Use the existing v10 Django package; no schema migration is required for this connection selector. Configure its `DJANGO_ALLOWED_HOSTS` with the Django server hostname/IP and `CORS_ALLOWED_ORIGINS` with the exact frontend website origins (scheme and port included), such as your published app origin and `http://localhost:8080` for a local frontend. Check the package's configuration instructions for those settings. Keep secrets only in the server environment.

For local operation, run the frontend locally as well when the hosted browser blocks requests to local/private addresses. HTTPS websites may block HTTP private-network connections, and browser local-network permissions vary. Selecting Local is not a guarantee that a hosted page can reach your computer. Internet-based features still require internet access.

## Accounts and records

This is a server selector, not synchronization. To have the same accounts and records from both locations, both Django deployments must use the same securely managed database and media storage, or use one hosted Django server from both frontend installations. Separate local and hosted databases contain separate records; they do not automatically synchronize. Never expose MySQL directly to the public internet.

Password-reset emails must use the server-configured frontend origin. Farm Advice separately needs its trusted online Django HTTPS origin configured in the Cloud function; choosing a local server does not change that trust setting or make local accounts eligible for hosted AI advice.

## Verification

Connection, session isolation and request-routing tests cover both modes. Live account sign-in and saved farm records must be verified after the actual Django server addresses are available; a successful connection test only confirms that the server responds, not that credentials or every module work.