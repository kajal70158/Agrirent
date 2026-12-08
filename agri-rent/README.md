# AgriRent 🚜 — Agricultural Equipment Rental Platform

Theme: deep agri-green (#1B4332) + wheat cream (#FEFAE0) + earth tones.
Languages: English / Hindi (हिंदी) / Marathi (मराठी) — toggle in navbar, persisted.

## Pages
- `index.html` — home, hero, stats, featured, categories
- `browse.html` — search / filter / sort (?cat=, ?q=)
- `detail.html?id=` — specs + 2-step booking: 1) dates/address → 2) payment (UPI QR / Razorpay / COD)
- `dashboard.html` — protected, bookings + payment method/status/txn + cancel
- `list-equipment.html` — owners publish listings (saved to backend when online)
- `login.html` / `signup.html` — auth (backend JWT when API up, else localStorage fallback)

## Auth
- **API mode** (backend running): bcrypt + JWT. Token in `localStorage: agrirent_api_token`.
- **Offline fallback**: SHA-256 hashed users in `localStorage` (demo only).
- Demo: `demo@agrirent.com` / `demo1234` (1-click on login page).

## Payments (detail.html step 2)
- Bill = subtotal + 5% GST + ₹199 delivery (free over ₹5000).
- **UPI**: QR (api.qrserver.com) + `upi://pay` intent from `POST /api/payments/order`; click “I've paid” → txn recorded.
- **Razorpay**: `checkout.js` with `RAZORPAY_KEY_ID` from `js/config.js`; real checkout when a valid key/order is used, else simulation. Verify via `POST /api/payments/verify`.
- **COD**: pay cash/UPI on delivery.
- To go live: Razorpay dashboard (Test mode) → keys into `backend/.env` + `js/config.js`.

## Backend (backend/ – Node.js + SQLite)
```bash
cd backend
cp .env.example .env   # set JWT_SECRET, Razorpay keys
npm install && npm start   # → http://localhost:4000
```
Endpoints: `/api/health`, `/api/auth/*`, `/api/equipment`, `/api/payments/order|verify`, `/api/bookings`. See `backend/README.md`.

## Run frontend
```bash
cd agri-rent && python3 -m http.server 8000
# → http://localhost:8000 (API auto-detected at http://localhost:4000)
```
Change API base: `localStorage.setItem('agrirent_api_base','http://localhost:4000')` or edit `js/config.js`.
