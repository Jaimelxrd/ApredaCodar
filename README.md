# Aprenda a Codar - frontend

React, TypeScript and Vite application for the Aprenda a Codar online course platform.

## Local development

1. Install Node.js 20.19+ or 22.12+.
2. Install the dependencies with `npm install`.
3. Start the local frontend with `npm run dev`.

The local frontend starts at `http://localhost:3000`. API requests use the same-origin path `/api/v1`; Vite proxies them to `https://aprendaacodar.onrender.com`. This keeps the HttpOnly refresh cookie on the frontend origin.

## Cloudflare Workers

`wrangler.jsonc` configures the Worker to serve the Vite build from `dist` and proxy `/api/v1/*` to the backend. Deploy the existing Worker (`aprendacodar`) with `npm run deploy:cloudflare`. Keep the frontend API base URL as `/api/v1`; do not set it to the Render URL in the Cloudflare build environment. The Worker proxies refresh cookies on the frontend origin, so the browser can keep using the backend's `HttpOnly; Secure; SameSite=Strict` cookie.

## API integration notes

Google login and registration setup is documented in [GOOGLE_AUTH_SETUP.md](./GOOGLE_AUTH_SETUP.md).
Email-code verification and SMTP setup are documented in [EMAIL_VERIFICATION_SETUP.md](./EMAIL_VERIFICATION_SETUP.md).

The access token stays in memory. The HttpOnly refresh cookie is sent with credentialed requests; simultaneous 401 responses share one refresh request. HTTP services are in `src/services` and API types are in `src/types.ts`.

The frontend implements the public catalog, course details, blog and comments, registration and login, student learning and payments, teacher course/content workflows, and the documented administration endpoints. The admin permissions screen uses enrollment grant and revoke endpoints. Teacher and admin course detail routes are available alongside edit and curriculum views. Administrative screens also cover dashboard activity, institution settings, global questions, teacher profiles and lifecycle actions, and signed payment proof links.

The admin curriculum catalog remains limited to courses available through the API; management of a separate global curriculum catalog is not part of the documented contract. Public and admin settings are used to display payment instructions during enrollment and edit them in the admin area.
