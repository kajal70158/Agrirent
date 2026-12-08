# AgriRent Backend (Node.js + SQLite)

Real REST API replacing browser `localStorage`. Frontend auto-detects it.

## Setup
```bash
cd backend
cp .env.example .env     # edit JWT_SECRET + Razorpay keys
npm install
npm start                # → http://localhost:4000
```
Serve frontend separately (or backend also serves `../` statically):
```bash
cd .. && python3 -m http.server 8000
# open http://localhost:8000
```
Set API base (default `http://localhost:4000`) — in browser console:
```js
localStorage.setItem('agrirent_api_base','http://localhost:4000')
```
or edit `js/config.js`.

## Endpoints
- `GET /api/health`
- `POST /api/auth/signup` `{name,email,phone,role,password}` → `{token,user}`
- `POST /api/auth/login` `{email,password}` → `{token,user}`
- `GET /api/auth/me` (Bearer)
- `GET /api/equipment` / `POST /api/equipment` (auth)
- `POST /api/payments/order` (auth) `{amount}` → `{orderId,keyId,upiIntent,mode}` — mock unless `RAZORPAY_KEY_SECRET` set
- `POST /api/payments/verify` (auth) → `{ok,txnId}`
- `GET /api/bookings` (auth), `POST /api/bookings` (auth), `PATCH /api/bookings/:id/cancel` (auth)

## Razorpay – go live (test mode)
1. https://dashboard.razorpay.com → Test mode → get **Key ID + Key Secret**
2. Put in `.env` (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) and same Key ID in `js/config.js`
3. Frontend loads `checkout.js` and opens real Razorpay checkout; backend `/verify` should verify signature with secret (stub included — add `crypto.createHmac('sha256', SECRET).update(orderId+'|'+paymentId)` check).

## UPI
`/api/payments/order` returns a `upiIntent` (`upi://pay?pa=...&am=...`) — frontend shows it as a QR (via api.qrserver.com) + “Open UPI app” link. Any UPI app (GPay/PhonePe/Paytm) can pay; verify endpoint marks booking `paid`.
