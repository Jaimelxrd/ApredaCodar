# Aprenda a Codar - frontend

React, TypeScript and Vite application for the Aprenda a Codar online course platform.

## Local development

1. Install Node.js 20.19+ or 22.12+.
2. Copy `.env.example` to `.env.local` and set `VITE_API_URL`.
3. Run `npm install` and `npm run dev`.

The local frontend starts at `http://localhost:3000`. For local development, `VITE_API_URL=/api/v1` sends API traffic through the Vite proxy to `https://aprendaacodar.onrender.com`; this keeps the HttpOnly refresh cookie on the frontend origin and avoids third-party cookie blocking. Restart Vite after changing environment variables.

## Cloudflare Pages

Use the Vite preset, `npm run build`, output directory `dist`, and set `VITE_API_URL=https://aprendaacodar.onrender.com/api/v1` in Cloudflare Pages. `public/_redirects` enables React Router SPA fallback.

## API integration notes

The access token stays in memory. The HttpOnly refresh cookie is sent with credentialed requests; simultaneous 401 responses share one refresh request. HTTP services are in `src/services` and API types are in `src/types.ts`.

The frontend implements the public catalog, course details, blog and comments, registration and login, student learning and payments, teacher course/content workflows, and the documented administration endpoints. The admin permissions screen uses enrollment grant and revoke endpoints. Teacher and admin course detail routes are available alongside edit and curriculum views. Administrative screens also cover dashboard activity, institution settings, global questions, teacher profiles and lifecycle actions, and signed payment proof links.

The admin curriculum catalog remains limited to courses available through the API; management of a separate global curriculum catalog is not part of the documented contract. Public and admin settings are used to display payment instructions during enrollment and edit them in the admin area.
