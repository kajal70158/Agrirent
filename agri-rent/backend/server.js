// AgriRent API – Express + SQLite + JWT + Razorpay + Notifications + Messaging + Drivers + Portals
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const mongoose = require('mongoose');
const db = require('./db');

let MongoUser = null;
if (process.env.MONGODB_URI) {
  MongoUser = mongoose.model('User', new mongoose.Schema({
    name: String, email: { type: String, unique: true }, phone: String,
    role: String, location: String, authProvider: String
  }, { collection: 'users', timestamps: true }));
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ MongoDB Atlas connected'))
    .catch((err) => console.warn('⚠️ MongoDB connection failed:', err.message));
}

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'agrirent_secret';
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_1DP5mmOlF5G5ag';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';
const MERCHANT_UPI = process.env.MERCHANT_UPI_ID || 'agrirent@upi';

app.use(cors({ origin: (process.env.FRONTEND_URL || '').split(',').filter(Boolean).length ? (process.env.FRONTEND_URL || '').split(',') : true }));
app.use(express.json());

function normalizeRole(role) {
  const r = String(role || '').trim().toLowerCase();
  if (r === 'renter' || r === 'equipment owner' || r === 'owner') return 'Renter';
  return 'Farmer';
}

const sign = (u) => jwt.sign({ id: u.id, email: u.email, name: u.name, role: normalizeRole(u.role) }, JWT_SECRET, { expiresIn: '7d' });

function auth(req, res, next) {
  const h = req.headers.authorization || '';
  const tok = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!tok) return res.status(401).json({ error: 'Login required' });
  try { req.user = jwt.verify(tok, JWT_SECRET); next(); }
  catch { return res.status(401).json({ error: 'Session expired. Please login again.' }); }
}

const pub = (u) => ({
  id: u.id, name: u.name, email: u.email, phone: u.phone || '',
  role: normalizeRole(u.role), authProvider: u.auth_provider || 'local',
  location: u.location || '', upiId: u.upi_id || ''
});

function addNotification(userEmail, title, body, kind = 'info') {
  if (!userEmail) return;
  db.prepare('INSERT INTO notifications (user_email,title,body,kind) VALUES (?,?,?,?)').run(userEmail, title, body, kind);
}

app.get('/api/health', (req, res) => res.json({ ok: true, razorpayKeyId: RAZORPAY_KEY_ID, mode: RAZORPAY_KEY_SECRET ? 'live-test' : 'mock' }));

// ---- Auth ----
app.post('/api/auth/signup', (req, res) => {
  const { name, email, phone, role, password, location } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
  if (String(password).length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  const em = String(email).trim().toLowerCase();
  const displayName = String(name || em.split('@')[0] || 'AgriRent User').trim();
  const normRole = normalizeRole(role);
  if (db.prepare('SELECT id FROM users WHERE email=?').get(em)) {
    return res.status(409).json({ error: 'Email already registered. Please login.' });
  }
  const r = db.prepare('INSERT INTO users (name,email,phone,role,pass_hash,auth_provider,location) VALUES (?,?,?,?,?,?,?)')
    .run(displayName, em, String(phone || ''), normRole, bcrypt.hashSync(password, 10), 'local', String(location || ''));
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(Number(r.lastInsertRowid));
  if (MongoUser && mongoose.connection.readyState === 1) {
    MongoUser.findOneAndUpdate(
      { email: em },
      { name: displayName, email: em, phone: String(phone || ''), role: normRole, location: String(location || ''), authProvider: 'local' },
      { upsert: true, new: true }
    ).catch(() => {});
  }
  addNotification(em, 'Welcome to AgriRent! 🎉', `Your ${normRole} portal is ready.`, 'success');
  res.json({ ok: true, token: sign(u), user: pub(u) });
});

app.post('/api/auth/google', (req, res) => {
  const { email, name, role, mode } = req.body || {};
  if (!email || !String(email).includes('@')) return res.status(400).json({ error: 'Valid Google email is required' });
  const em = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT * FROM users WHERE email=?').get(em);

  if (mode === 'login') {
    if (!existing) return res.status(404).json({ error: 'No account found for this Google email. Please sign up first.' });
    return res.json({ ok: true, token: sign(existing), user: pub(existing) });
  }
  if (existing) {
    return res.json({ ok: true, alreadyExists: true, user: pub(existing), message: 'Google account already registered. Please login.' });
  }
  const displayName = String(name || em.split('@')[0] || 'Google User').trim();
  const normRole = normalizeRole(role);
  const randPass = crypto.randomBytes(16).toString('hex');
  const r = db.prepare('INSERT INTO users (name,email,phone,role,pass_hash,auth_provider) VALUES (?,?,?,?,?,?)')
    .run(displayName, em, '', normRole, bcrypt.hashSync(randPass, 10), 'google');
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(Number(r.lastInsertRowid));
  addNotification(em, 'Google Account Connected 🎉', `Welcome to your ${normRole} portal.`, 'success');
  res.json({ ok: true, user: pub(u) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const em = String(email || '').trim().toLowerCase();
  const u = db.prepare('SELECT * FROM users WHERE email=?').get(em);
  if (!u) return res.status(401).json({ error: 'Invalid email or password' });
  if (u.auth_provider === 'google' && !bcrypt.compareSync(String(password || ''), u.pass_hash)) {
    return res.status(401).json({ error: 'This account uses Google Sign-In. Please click "Login with Google".' });
  }
  if (!bcrypt.compareSync(String(password || ''), u.pass_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({ token: sign(u), user: pub(u) });
});

app.get('/api/auth/me', auth, (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id);
  if (!u) return res.status(404).json({ error: 'User not found' });
  res.json({ user: pub(u) });
});

app.patch('/api/auth/profile', auth, (req, res) => {
  const { name, phone, location, upiId } = req.body || {};
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id);
  if (!u) return res.status(404).json({ error: 'User not found' });
  db.prepare('UPDATE users SET name=?, phone=?, location=?, upi_id=? WHERE id=?')
    .run(
      name !== undefined ? String(name).trim() : u.name,
      phone !== undefined ? String(phone).trim() : u.phone,
      location !== undefined ? String(location).trim() : u.location,
      upiId !== undefined ? String(upiId).trim() : u.upi_id,
      u.id
    );
  const updated = db.prepare('SELECT * FROM users WHERE id=?').get(u.id);
  res.json({ ok: true, user: pub(updated) });
});

// ---- Equipment ----
function mapEquipment(r) {
  return {
    id: r.id, name: r.name, category: r.category, price: r.price, location: r.location,
    rating: r.rating, trips: r.trips, img: r.img, desc: r.description, description: r.description,
    specs: JSON.parse(r.specs || '{}'), ownerEmail: r.owner_email || '',
    status: r.status || 'Available', operatorIncluded: Boolean(r.operator_included)
  };
}

app.get('/api/equipment', (req, res) => {
  const rows = db.prepare('SELECT * FROM equipment ORDER BY created_at DESC').all().map(mapEquipment);
  res.json({ equipment: rows });
});

app.post('/api/equipment', auth, (req, res) => {
  const { name, category, price, location, description, img, specs, operatorIncluded } = req.body || {};
  if (!name || !price || !location) return res.status(400).json({ error: 'name, price, location required' });
  const id = 'eq-' + Date.now();
  const specsObj = typeof specs === 'object' && specs ? specs : { Owner: req.user.name };
  db.prepare('INSERT INTO equipment (id,name,category,price,location,img,description,specs,owner_email,status,operator_included) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
    .run(id, String(name).trim(), category || 'Tractors', Number(price), String(location).trim(), img || '', description || '', JSON.stringify(specsObj), req.user.email, 'Available', operatorIncluded ? 1 : 0);
  const row = db.prepare('SELECT * FROM equipment WHERE id=?').get(id);
  res.json({ ok: true, id, equipment: mapEquipment(row) });
});

app.patch('/api/equipment/:id', auth, (req, res) => {
  const eq = db.prepare('SELECT * FROM equipment WHERE id=?').get(req.params.id);
  if (!eq) return res.status(404).json({ error: 'Equipment not found' });
  if (eq.owner_email && eq.owner_email !== req.user.email) return res.status(403).json({ error: 'Not authorized' });
  const { name, category, price, location, description, status, operatorIncluded } = req.body || {};
  db.prepare('UPDATE equipment SET name=?, category=?, price=?, location=?, description=?, status=?, operator_included=? WHERE id=?')
    .run(
      name !== undefined ? String(name).trim() : eq.name,
      category !== undefined ? category : eq.category,
      price !== undefined ? Number(price) : eq.price,
      location !== undefined ? String(location).trim() : eq.location,
      description !== undefined ? description : eq.description,
      status !== undefined ? status : (eq.status || 'Available'),
      operatorIncluded !== undefined ? (operatorIncluded ? 1 : 0) : eq.operator_included,
      eq.id
    );
  const updated = db.prepare('SELECT * FROM equipment WHERE id=?').get(eq.id);
  res.json({ ok: true, equipment: mapEquipment(updated) });
});

app.delete('/api/equipment/:id', auth, (req, res) => {
  const eq = db.prepare('SELECT * FROM equipment WHERE id=?').get(req.params.id);
  if (!eq) return res.status(404).json({ error: 'Equipment not found' });
  if (eq.owner_email && eq.owner_email !== req.user.email) return res.status(403).json({ error: 'Not authorized' });
  db.prepare('DELETE FROM equipment WHERE id=?').run(eq.id);
  res.json({ ok: true });
});

// ---- Payments ----
app.post('/api/payments/order', auth, (req, res) => {
  const amount = Math.round(Number(req.body?.amount || 0));
  if (!amount || amount < 1) return res.status(400).json({ error: 'Invalid amount' });
  const orderId = 'order_' + Date.now().toString(36);
  const upiIntent = `upi://pay?pa=${encodeURIComponent(MERCHANT_UPI)}&pn=${encodeURIComponent('AgriRent')}&am=${amount}&cu=INR&tn=${orderId}`;
  res.json({ orderId, amount, currency: 'INR', keyId: RAZORPAY_KEY_ID, upiIntent, mode: RAZORPAY_KEY_SECRET ? 'razorpay-live-test' : 'mock' });
});

app.post('/api/payments/verify', auth, (req, res) => {
  const { orderId, paymentId, method } = req.body || {};
  res.json({ ok: true, txnId: paymentId || ('pay_' + Date.now().toString(36)), orderId, method: method || 'upi' });
});

// ---- Bookings ----
function mapBooking(b) {
  return {
    id: b.id, email: b.email, name: b.name, equipId: b.equip_id, equipName: b.equip_name,
    price: b.price, from: b.from_date, to: b.to_date, days: b.days, total: b.total,
    address: b.address, payMethod: b.pay_method, payStatus: b.pay_status, txnId: b.txn_id,
    status: b.status, ownerEmail: b.owner_email || '', driverName: b.driver_name || '', createdAt: b.created_at
  };
}

app.get('/api/bookings', auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM bookings WHERE email=? ORDER BY created_at DESC').all(req.user.email);
  res.json({ bookings: rows.map(mapBooking) });
});

app.get('/api/renter/bookings', auth, (req, res) => {
  const rows = db.prepare(`
    SELECT b.* FROM bookings b
    LEFT JOIN equipment e ON b.equip_id = e.id
    WHERE b.owner_email = ? OR e.owner_email = ?
    ORDER BY b.created_at DESC
  `).all(req.user.email, req.user.email);
  res.json({ bookings: rows.map(mapBooking) });
});

app.post('/api/bookings', auth, (req, res) => {
  const { equipId, from, to, days, total, address, payMethod, payStatus, txnId } = req.body || {};
  if (!equipId || !from || !to || !address) return res.status(400).json({ error: 'Missing booking fields' });
  const eq = db.prepare('SELECT * FROM equipment WHERE id=?').get(equipId);
  const id = 'BK' + Date.now().toString().slice(-7);
  const ownerEmail = eq ? (eq.owner_email || 'renter@agrirent.com') : 'renter@agrirent.com';
  db.prepare('INSERT INTO bookings (id,email,name,equip_id,equip_name,price,from_date,to_date,days,total,address,pay_method,pay_status,txn_id,status,owner_email) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .run(id, req.user.email, req.user.name, equipId, eq ? eq.name : 'Equipment', eq ? eq.price : 0, from, to, Number(days) || 1, Number(total) || 0, address, payMethod || 'cod', payStatus || (payMethod === 'cod' ? 'pending' : 'paid'), txnId || null, 'pending', ownerEmail);
  if (eq) db.prepare('UPDATE equipment SET trips = trips + 1 WHERE id=?').run(eq.id);
  addNotification(ownerEmail, 'New Booking Request 📥', `${req.user.name} booked ${eq ? eq.name : 'equipment'} (${from} to ${to}).`, 'info');
  addNotification(req.user.email, 'Booking Placed ✅', `Booking ${id} submitted to owner for ${eq ? eq.name : 'equipment'}.`, 'success');
  res.json({ ok: true, id });
});

app.patch('/api/bookings/:id/cancel', auth, (req, res) => {
  const bk = db.prepare('SELECT * FROM bookings WHERE id=? AND email=?').get(req.params.id, req.user.email);
  if (!bk) return res.status(404).json({ error: 'Booking not found' });
  db.prepare("UPDATE bookings SET status='cancelled' WHERE id=?").run(bk.id);
  addNotification(bk.owner_email, 'Booking Cancelled', `Farmer cancelled booking ${bk.id} (${bk.equip_name}).`, 'info');
  res.json({ ok: true });
});

app.patch('/api/bookings/:id/status', auth, (req, res) => {
  const { status, payStatus, driverName } = req.body || {};
  const allowed = ['pending', 'confirmed', 'active', 'completed', 'cancelled'];
  if (status && !allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const bk = db.prepare('SELECT * FROM bookings WHERE id=?').get(req.params.id);
  if (!bk) return res.status(404).json({ error: 'Booking not found' });
  const eq = bk.equip_id ? db.prepare('SELECT owner_email FROM equipment WHERE id=?').get(bk.equip_id) : null;
  const ownerEmail = bk.owner_email || (eq && eq.owner_email);
  if (ownerEmail && ownerEmail !== req.user.email) return res.status(403).json({ error: 'Not authorized' });
  db.prepare('UPDATE bookings SET status=?, pay_status=?, driver_name=? WHERE id=?')
    .run(status || bk.status, payStatus || bk.pay_status, driverName !== undefined ? driverName : (bk.driver_name || ''), bk.id);
  if (status) {
    addNotification(bk.email, `Booking ${status.toUpperCase()} 🚜`, `Your booking ${bk.id} (${bk.equip_name}) is now ${status}.`, status === 'cancelled' ? 'info' : 'success');
  }
  res.json({ ok: true });
});

// ---- Reviews ----
app.get('/api/reviews', (req, res) => {
  const equipId = req.query.equipId;
  const rows = equipId
    ? db.prepare('SELECT * FROM reviews WHERE equip_id=? ORDER BY created_at DESC').all(equipId)
    : db.prepare('SELECT * FROM reviews ORDER BY created_at DESC LIMIT 50').all();
  res.json({ reviews: rows });
});

app.post('/api/reviews', auth, (req, res) => {
  const { equipId, bookingId, rating, comment } = req.body || {};
  const numRating = Math.min(5, Math.max(1, Number(rating || 5)));
  if (!equipId) return res.status(400).json({ error: 'equipId required' });
  db.prepare('INSERT INTO reviews (equip_id,booking_id,user_email,user_name,rating,comment) VALUES (?,?,?,?,?,?)')
    .run(equipId, bookingId || null, req.user.email, req.user.name, numRating, String(comment || '').trim());
  const avg = db.prepare('SELECT AVG(rating) r FROM reviews WHERE equip_id=?').get(equipId);
  if (avg && avg.r) db.prepare('UPDATE equipment SET rating=? WHERE id=?').run(Math.round(avg.r * 10) / 10, equipId);
  res.json({ ok: true });
});

// ---- Wishlist ----
app.get('/api/wishlist', auth, (req, res) => {
  const rows = db.prepare('SELECT equip_id FROM wishlist WHERE user_email=?').all(req.user.email);
  res.json({ items: rows.map(r => r.equip_id) });
});

app.post('/api/wishlist/toggle', auth, (req, res) => {
  const { equipId } = req.body || {};
  if (!equipId) return res.status(400).json({ error: 'equipId required' });
  const existing = db.prepare('SELECT 1 FROM wishlist WHERE user_email=? AND equip_id=?').get(req.user.email, equipId);
  if (existing) db.prepare('DELETE FROM wishlist WHERE user_email=? AND equip_id=?').run(req.user.email, equipId);
  else db.prepare('INSERT INTO wishlist (user_email, equip_id) VALUES (?,?)').run(req.user.email, equipId);
  const rows = db.prepare('SELECT equip_id FROM wishlist WHERE user_email=?').all(req.user.email);
  res.json({ ok: true, items: rows.map(r => r.equip_id) });
});

// ---- Notifications ----
app.get('/api/notifications', auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM notifications WHERE user_email=? ORDER BY created_at DESC LIMIT 20').all(req.user.email);
  res.json({ notifications: rows });
});

app.post('/api/notifications/read', auth, (req, res) => {
  db.prepare('UPDATE notifications SET is_read=1 WHERE user_email=?').run(req.user.email);
  res.json({ ok: true });
});

// ---- Farmer <-> Renter Messaging ----
app.get('/api/messages', auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM messages WHERE from_email=? OR to_email=? ORDER BY created_at DESC LIMIT 60').all(req.user.email, req.user.email);
  res.json({ messages: rows });
});

app.post('/api/messages', auth, (req, res) => {
  const { toEmail, equipId, equipName, body } = req.body || {};
  if (!toEmail || !body) return res.status(400).json({ error: 'toEmail and body required' });
  const em = String(toEmail).trim().toLowerCase();
  const r = db.prepare('INSERT INTO messages (from_email,from_name,to_email,equip_id,equip_name,body) VALUES (?,?,?,?,?,?)')
    .run(req.user.email, req.user.name, em, equipId || null, equipName || 'General Inquiry', String(body).trim());
  addNotification(em, `New Message from ${req.user.name} 💬`, String(body).trim().slice(0, 80), 'info');
  res.json({ ok: true, id: Number(r.lastInsertRowid) });
});

// ---- Renter Drivers ----
app.get('/api/renter/drivers', auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM drivers WHERE owner_email=? ORDER BY created_at DESC').all(req.user.email);
  res.json({ drivers: rows });
});

app.post('/api/renter/drivers', auth, (req, res) => {
  const { name, phone, specialty } = req.body || {};
  if (!name || !phone) return res.status(400).json({ error: 'name and phone required' });
  const r = db.prepare('INSERT INTO drivers (owner_email,name,phone,specialty) VALUES (?,?,?,?)')
    .run(req.user.email, String(name).trim(), String(phone).trim(), specialty || 'Tractor & Implements');
  res.json({ ok: true, id: Number(r.lastInsertRowid) });
});

app.delete('/api/renter/drivers/:id', auth, (req, res) => {
  db.prepare('DELETE FROM drivers WHERE id=? AND owner_email=?').run(req.params.id, req.user.email);
  res.json({ ok: true });
});

// ---- Renter Maintenance ----
app.get('/api/renter/maintenance', auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM maintenance_logs WHERE owner_email=? ORDER BY created_at DESC').all(req.user.email);
  res.json({ logs: rows });
});

app.post('/api/renter/maintenance', auth, (req, res) => {
  const { equipId, serviceType, notes, cost, nextDue } = req.body || {};
  if (!equipId || !serviceType) return res.status(400).json({ error: 'equipId and serviceType required' });
  const eq = db.prepare('SELECT name FROM equipment WHERE id=?').get(equipId);
  const r = db.prepare('INSERT INTO maintenance_logs (owner_email,equip_id,equip_name,service_type,notes,cost,next_due) VALUES (?,?,?,?,?,?,?)')
    .run(req.user.email, equipId, eq ? eq.name : equipId, serviceType, notes || '', Number(cost || 0), nextDue || '');
  res.json({ ok: true, id: Number(r.lastInsertRowid) });
});

app.delete('/api/renter/maintenance/:id', auth, (req, res) => {
  db.prepare('DELETE FROM maintenance_logs WHERE id=? AND owner_email=?').run(req.params.id, req.user.email);
  res.json({ ok: true });
});

// ---- Agricultural Market (Mandi) API ----
app.get('/api/agri/mandi', (req, res) => {
  res.json({
    updated: '2026-12-03',
    prices: [
      { crop: 'Wheat (Lokwan)', mandi: 'Ludhiana, Punjab', msp: 2425, modal: 2560, unit: 'Quintal', trend: '+2.4%', history: [2410, 2450, 2480, 2500, 2530, 2560] },
      { crop: 'Paddy (Basmati 1121)', mandi: 'Karnal, Haryana', msp: 2300, modal: 3850, unit: 'Quintal', trend: '+4.1%', history: [3580, 3640, 3700, 3750, 3810, 3850] },
      { crop: 'Soybean (Yellow)', mandi: 'Indore, MP', msp: 4892, modal: 4720, unit: 'Quintal', trend: '-1.2%', history: [4840, 4810, 4790, 4760, 4740, 4720] },
      { crop: 'Cotton (Long Staple)', mandi: 'Rajkot, Gujarat', msp: 7521, modal: 7680, unit: 'Quintal', trend: '+1.8%', history: [7490, 7520, 7560, 7610, 7640, 7680] },
      { crop: 'Mustard (Sarson)', mandi: 'Jaipur, Rajasthan', msp: 5950, modal: 6140, unit: 'Quintal', trend: '+3.0%', history: [5890, 5940, 6010, 6060, 6100, 6140] },
      { crop: 'Gram (Chana)', mandi: 'Ahmednagar, MH', msp: 5650, modal: 5890, unit: 'Quintal', trend: '+1.5%', history: [5740, 5780, 5810, 5840, 5870, 5890] },
      { crop: 'Maize', mandi: 'Guntur, AP', msp: 2225, modal: 2340, unit: 'Quintal', trend: '+0.9%', history: [2280, 2295, 2310, 2320, 2330, 2340] },
      { crop: 'Onion (Red)', mandi: 'Nashik, Maharashtra', msp: null, modal: 2150, unit: 'Quintal', trend: '+5.6%', history: [1890, 1950, 2010, 2060, 2110, 2150] }
    ]
  });
});

app.use(express.static(__dirname + '/../'));
app.listen(PORT, () => console.log(`✅ AgriRent API on http://localhost:${PORT} (mode: ${RAZORPAY_KEY_SECRET ? 'razorpay-test' : 'mock-payments'})`));
