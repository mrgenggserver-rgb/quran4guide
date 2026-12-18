# Statewide Digital Campaign

Responsive React + Vite landing page with a Node.js/Express + MongoDB registration API.

## Included
- Responsive landing page with campaign overview, three competition categories, prize structure, guidelines and registration.
- Separate prize awards for each category:
  - Essay Writing: ₹10,000 / ₹5,000 / ₹3,000
  - Poster Design: ₹10,000 / ₹5,000 / ₹3,000
  - Reels Making: ₹10,000 / ₹5,000 / ₹3,000
- Registration form with client-side validation and API integration.
- Express API and MongoDB registration model.

## Run the frontend
1. Install Node.js (18+ recommended).
2. In the project root run:
   ```bash
   npm install
   npm run dev
   ```
3. Open the local URL printed by Vite (normally http://localhost:5173).

## Run the backend
1. Open a second terminal:
   ```bash
   cd server
   npm install
   ```
2. Copy `.env.example` to `.env`.
3. Add your MongoDB Atlas connection string to `MONGODB_URI`.
4. Set `CLIENT_ORIGIN=http://localhost:5173`.
5. Start the API:
   ```bash
   npm run dev
   ```
6. Health check: http://localhost:5000/api/health

The frontend submits registrations to `http://localhost:5000/api/registrations` by default. For a deployed API, create a root `.env` with:
```bash
VITE_API_URL=https://your-api-domain.example
```
Then rebuild the frontend.

## Before publishing
Replace or confirm the campaign organiser name, official contact details, registration deadline, category-specific file requirements, judging criteria, and final submission instructions. These details were not supplied, so the starter uses neutral wording and does not invent them.

## Suggested deployment
- Frontend: Vercel or Netlify (build command `npm run build`, output directory `dist`).
- Backend: Render or another Node.js host (root directory `server`, build command `npm install`, start command `npm start`).
- Database: MongoDB Atlas.
- Configure `CLIENT_ORIGIN` on the backend to your live frontend domain and `VITE_API_URL` on the frontend to your live API URL.
