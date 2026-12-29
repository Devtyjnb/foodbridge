# FoodBridge

A full-stack platform that connects food donors with verified NGOs, so surplus food is collected before it expires.

## Features
- Donor, NGO and admin roles with JWT cookie authentication
- Food listings with photos, pickup deadlines and map location
- Nearby search with distance, category and urgency filters
- One active claim per donation, enforced by the database
- QR code pickup verification and status timeline
- In-app and email notifications
- NGO verification, reports, moderation and analytics

## Tech stack
React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Cloudinary, Leaflet with Ola Maps, Brevo

## Run locally
You need Node.js 24 or newer and a MongoDB Atlas database.

1. Copy `backend/.env.example` to `backend/.env` and fill in your values.
2. Create `frontend/.env` with `VITE_OLA_MAPS_KEY=your_key`.
3. Start the backend: `cd backend`, `npm install`, `npm run dev`
4. In a second terminal: `cd frontend`, `npm install`, `npm run dev`
5. Open http://localhost:5173

To create an admin, run this inside `backend`:
`node --env-file=.env scripts/createAdmin.js`