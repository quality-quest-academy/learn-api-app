# Bruno collection

Open this `bruno` folder as a collection in Bruno and select the **Local**
environment. It sets `baseUrl` to `http://localhost:5000` and provides sample
product, user, and role IDs. Start the backend from `backend/` with `npm start`.

The collection includes each explicitly registered API route, both OpenAPI JSON
aliases, and the product-of-the-day redirect. Swagger UI (`/api-docs` and
`/docs`) and the SPA fallback are browser pages rather than API requests.

Run **Create User**, then **Delete User by ID** in the same session.
Bruno saves the returned ID as `createdUserId` and clears it after a 204 response.
Set `roleId` to your own created role ID before running the role deletion request.
The server stores users and roles in memory, so changes reset when it restarts.
