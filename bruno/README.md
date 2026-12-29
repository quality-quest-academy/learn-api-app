# Bruno collection

Open this `bruno` folder as a collection in Bruno and select the **Local**
environment. It sets `baseUrl` to `http://localhost:5000` and provides sample
product, user, and role IDs. Start the backend from `backend/` with `npm start`.

The collection includes each explicitly registered API route, both OpenAPI JSON
aliases, and the product-of-the-day redirect. Swagger UI (`/api-docs` and
`/docs`) and the SPA fallback are browser pages rather than API requests.

For user deletion set `createdUserId` to the ID returned by your own POST.
Set `roleId` to your own created role ID before running the role deletion request.
The server stores users and roles in memory, so changes reset when it restarts.
