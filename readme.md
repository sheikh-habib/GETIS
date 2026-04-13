# GETIS — Global Explorer Tourism Information System (Demo)
This archive contains a frontend demo and conceptual backend files for the GETIS project (proposal provided by the user).

## Structure
- `frontend/`
  - `index.html` — Main site (uses Tailwind CDN). Open this file in a browser to interact with the demo UI.
  - `app.js` — JavaScript that simulates booking submission, storage (localStorage), and reporting.
- `backend/`
  - `GETIS_API.cs` — Conceptual C# Web API skeleton showing models, controller, and reporting endpoints (not a full runnable project).
- `docs/`
  - `proposal_original.txt` — Plain text copy of the proposal you provided.
  - `UML_usecase.txt` — ASCII-style use case summary.
- `README.md` — This file.

## How to run
1. Unzip the archive.
2. Open `frontend/index.html` in your browser. The site will run entirely client-side.
3. To implement a real backend, use `backend/GETIS_API.cs` as a starting point for an ASP.NET Core Web API project.

## Notes
- Payment, authentication, and real database connections are intentionally out-of-scope per the original proposal.
- The frontend stores bookings in `localStorage` for demonstration and can export bookings to CSV.

