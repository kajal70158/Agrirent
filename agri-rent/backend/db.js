// SQLite (Node 22+ built-in node:sqlite, no native deps) + rich AgriRent seed data
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = process.env.DB_PATH || path.join(__dirname, 'agrirent.db');
const db = new DatabaseSync(dbPath);

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  role TEXT DEFAULT 'Farmer',
  pass_hash TEXT NOT NULL,
  auth_provider TEXT DEFAULT 'local',
  location TEXT DEFAULT '',
  upi_id TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS equipment (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT,
  price INTEGER NOT NULL,
  location TEXT,
  rating REAL DEFAULT 4.6,
  trips INTEGER DEFAULT 0,
  img TEXT,
  description TEXT,
  specs TEXT,
  owner_email TEXT,
  status TEXT DEFAULT 'Available',
  operator_included INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  equip_id TEXT,
  equip_name TEXT,
  price INTEGER,
  from_date TEXT,
  to_date TEXT,
  days INTEGER,
  total INTEGER,
  address TEXT,
  pay_method TEXT DEFAULT 'cod',
  pay_status TEXT DEFAULT 'pending',
  txn_id TEXT,
  status TEXT DEFAULT 'confirmed',
  owner_email TEXT,
  driver_name TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  equip_id TEXT NOT NULL,
  booking_id TEXT,
  user_email TEXT NOT NULL,
  user_name TEXT,
  rating INTEGER NOT NULL,
  comment TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS wishlist (
  user_email TEXT NOT NULL,
  equip_id TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  PRIMARY KEY (user_email, equip_id)
);
CREATE TABLE IF NOT EXISTS maintenance_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_email TEXT NOT NULL,
  equip_id TEXT NOT NULL,
  equip_name TEXT,
  service_type TEXT NOT NULL,
  notes TEXT,
  cost INTEGER DEFAULT 0,
  next_due TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_email TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  kind TEXT DEFAULT 'info',
  is_read INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  from_email TEXT NOT NULL,
  from_name TEXT,
  to_email TEXT NOT NULL,
  equip_id TEXT,
  equip_name TEXT,
  body TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS drivers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_email TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  specialty TEXT DEFAULT 'Tractor & Harvester',
  status TEXT DEFAULT 'Available',
  created_at TEXT DEFAULT (datetime('now'))
);
`);

function ensureColumn(table, column, def) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name);
  if (!cols.includes(column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${def}`);
}
ensureColumn('users', 'auth_provider', "TEXT DEFAULT 'local'");
ensureColumn('users', 'location', "TEXT DEFAULT ''");
ensureColumn('users', 'upi_id', "TEXT DEFAULT ''");
ensureColumn('equipment', 'status', "TEXT DEFAULT 'Available'");
ensureColumn('equipment', 'operator_included', 'INTEGER DEFAULT 0');
ensureColumn('bookings', 'owner_email', 'TEXT');
ensureColumn('bookings', 'driver_name', "TEXT DEFAULT ''");

function seed() {
  const demoPassHash = bcrypt.hashSync('demo1234', 10);

  if (!db.prepare('SELECT id FROM users WHERE email=?').get('demo@agrirent.com')) {
    db.prepare('INSERT INTO users (name,email,phone,role,pass_hash,location) VALUES (?,?,?,?,?,?)')
      .run('Demo Farmer', 'demo@agrirent.com', '9876543210', 'Farmer', demoPassHash, 'Ludhiana, Punjab');
  }
  if (!db.prepare('SELECT id FROM users WHERE email=?').get('renter@agrirent.com')) {
    db.prepare('INSERT INTO users (name,email,phone,role,pass_hash,location,upi_id) VALUES (?,?,?,?,?,?,?)')
      .run('Harpreet Equipment Rentals', 'renter@agrirent.com', '9811223344', 'Renter', demoPassHash, 'Ludhiana, Punjab', 'harpreet@okicici');
  }

  const n = db.prepare('SELECT COUNT(*) v FROM equipment').get().v;
  if (n === 0) {
    const items = [
      ['eq-tractor-jd', 'John Deere 5075E Tractor – 75HP', 'Tractors', 1800, 'Ludhiana, Punjab', 4.9, 132, 'https://images.unsplash.com/photo-1592803198182-9a91b7fca34e?auto=format&fit=crop&w=800&q=80', '75HP 4WD utility tractor with heavy-duty PTO and optional trained driver.', JSON.stringify({ Power: '75 HP', Fuel: 'Diesel', Drive: '4WD', Year: '2023' }), 'renter@agrirent.com', 1],
      ['eq-tractor-mf', 'Massey Ferguson 7250 PowerUp', 'Tractors', 1500, 'Indore, MP', 4.8, 98, 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80', '50HP fuel-efficient workhorse ideal for rotavator, seed drill and trolley haulage.', JSON.stringify({ Power: '50 HP', Fuel: 'Diesel', Drive: '2WD', Year: '2022' }), 'renter@agrirent.com', 0],
      ['eq-combine', 'Combine Harvester – Wheat & Paddy', 'Harvesters', 5500, 'Karnal, Haryana', 4.9, 64, 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80', 'High-capacity 14ft cutter combine with grain tank and straw chopper.', JSON.stringify({ Width: '14 ft', Capacity: '1.2 acre/hr', Fuel: 'Diesel' }), 'renter@agrirent.com', 1],
      ['eq-rotavator', 'Rotavator 7ft Heavy Duty', 'Tillage', 650, 'Nashik, Maharashtra', 4.7, 210, 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80', '42-blade multi-speed rotavator for fine seedbed prep across all soil types.', JSON.stringify({ Width: '7 ft', Blades: '42', PTO: '540 RPM' }), 'renter@agrirent.com', 0],
      ['eq-drone', 'Agri Spray Drone – DJI Agras Type', 'Drones', 2500, 'Coimbatore, TN', 5.0, 41, 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=800&q=80', '10L smart agricultural spray drone with DGCA-certified pilot included.', JSON.stringify({ Tank: '10 L', Coverage: '8-10 acre/day', Pilot: 'Included' }), 'renter@agrirent.com', 1],
      ['eq-sprayer', 'Boom Sprayer 400L Tractor Mounted', 'Spraying', 900, 'Guntur, AP', 4.8, 88, 'https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=800&q=80', '12m wide boom sprayer with 400L tank — cuts chemical waste by 30%.', JSON.stringify({ Tank: '400 L', Boom: '12 m', Pump: 'Diaphragm' }), 'renter@agrirent.com', 0],
      ['eq-baler', 'Square Straw Baler', 'Harvesting', 2200, 'Patiala, Punjab', 4.7, 52, 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80', 'Paddy straw baler for zero-burning residue management, includes twine.', JSON.stringify({ Bale: '45 kg', Output: '300 bale/day' }), 'renter@agrirent.com', 1],
      ['eq-pump', 'Solar + Diesel Irrigation Pump 7.5HP', 'Irrigation', 550, 'Ahmednagar, MH', 4.6, 176, 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80', '7.5HP hybrid pump set with 100m HDPE pipe and quick delivery.', JSON.stringify({ Power: '7.5 HP', Head: '60 m', Pipe: '100 m' }), 'renter@agrirent.com', 0]
    ];
    const ins = db.prepare('INSERT INTO equipment (id,name,category,price,location,rating,trips,img,description,specs,owner_email,operator_included) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
    for (const r of items) ins.run(...r);
  } else {
    db.prepare("UPDATE equipment SET owner_email='renter@agrirent.com' WHERE owner_email IS NULL OR owner_email=''").run();
  }

  if (db.prepare('SELECT COUNT(*) v FROM bookings').get().v === 0) {
    db.prepare(`INSERT INTO bookings (id,email,name,equip_id,equip_name,price,from_date,to_date,days,total,address,pay_method,pay_status,txn_id,status,owner_email,driver_name)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run('BK100421', 'demo@agrirent.com', 'Demo Farmer', 'eq-tractor-jd', 'John Deere 5075E Tractor – 75HP', 1800, '2026-12-05', '2026-12-06', 2, 3979, 'Village Jagraon, Ludhiana, Punjab', 'upi', 'paid', 'UPI98421A', 'confirmed', 'renter@agrirent.com', 'Gurpreet Singh');
    db.prepare(`INSERT INTO bookings (id,email,name,equip_id,equip_name,price,from_date,to_date,days,total,address,pay_method,pay_status,txn_id,status,owner_email,driver_name)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run('BK100422', 'demo@agrirent.com', 'Demo Farmer', 'eq-rotavator', 'Rotavator 7ft Heavy Duty', 650, '2026-12-08', '2026-12-09', 2, 1564, 'Village Khanna, Ludhiana, Punjab', 'cod', 'pending', null, 'pending', 'renter@agrirent.com', '');
    db.prepare(`INSERT INTO bookings (id,email,name,equip_id,equip_name,price,from_date,to_date,days,total,address,pay_method,pay_status,txn_id,status,owner_email,driver_name)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run('BK100389', 'demo@agrirent.com', 'Demo Farmer', 'eq-combine', 'Combine Harvester – Wheat & Paddy', 5500, '2026-11-21', '2026-11-22', 2, 11550, 'Village Samrala, Ludhiana, Punjab', 'razorpay', 'paid', 'pay_RZP7721', 'completed', 'renter@agrirent.com', 'Balwinder Gill');
  }

  if (db.prepare('SELECT COUNT(*) v FROM reviews').get().v === 0) {
    db.prepare('INSERT INTO reviews (equip_id,booking_id,user_email,user_name,rating,comment) VALUES (?,?,?,?,?,?)')
      .run('eq-tractor-jd', 'BK100421', 'demo@agrirent.com', 'Demo Farmer', 5, 'Tractor arrived on time at 7 AM. Powerful 4WD and very cooperative operator.');
    db.prepare('INSERT INTO reviews (equip_id,booking_id,user_email,user_name,rating,comment) VALUES (?,?,?,?,?,?)')
      .run('eq-combine', 'BK100389', 'demo@agrirent.com', 'Demo Farmer', 5, 'Clean harvesting with minimal grain loss. Finished 9 acres in one day!');
  }

  if (db.prepare('SELECT COUNT(*) v FROM maintenance_logs').get().v === 0) {
    db.prepare('INSERT INTO maintenance_logs (owner_email,equip_id,equip_name,service_type,notes,cost,next_due) VALUES (?,?,?,?,?,?,?)')
      .run('renter@agrirent.com', 'eq-tractor-jd', 'John Deere 5075E Tractor – 75HP', 'Engine Oil & Filter Service', 'Replaced hydraulic filter and 15W40 oil at 400 hrs', 3200, '2027-02-15');
  }

  if (db.prepare('SELECT COUNT(*) v FROM drivers').get().v === 0) {
    db.prepare('INSERT INTO drivers (owner_email,name,phone,specialty,status) VALUES (?,?,?,?,?)')
      .run('renter@agrirent.com', 'Gurpreet Singh', '9872011223', '4WD Tractors & Tillage', 'Assigned');
    db.prepare('INSERT INTO drivers (owner_email,name,phone,specialty,status) VALUES (?,?,?,?,?)')
      .run('renter@agrirent.com', 'Balwinder Gill', '9814099887', 'Combine Harvesters & Balers', 'Available');
    db.prepare('INSERT INTO drivers (owner_email,name,phone,specialty,status) VALUES (?,?,?,?,?)')
      .run('renter@agrirent.com', 'Arjun Nair', '9443011220', 'DGCA Agri Drone Pilot', 'Available');
  }

  if (db.prepare('SELECT COUNT(*) v FROM notifications').get().v === 0) {
    db.prepare('INSERT INTO notifications (user_email,title,body,kind) VALUES (?,?,?,?)')
      .run('demo@agrirent.com', 'Tractor Booking Confirmed 🚜', 'Your John Deere 5075E Tractor (BK100421) is confirmed with driver Gurpreet Singh.', 'success');
    db.prepare('INSERT INTO notifications (user_email,title,body,kind) VALUES (?,?,?,?)')
      .run('demo@agrirent.com', 'Mandi Wheat Price Up +2.4% 📈', 'Ludhiana Mandi modal price reached ₹2,560/Qtl today.', 'info');
    db.prepare('INSERT INTO notifications (user_email,title,body,kind) VALUES (?,?,?,?)')
      .run('renter@agrirent.com', 'New Booking Request 📥', 'Demo Farmer requested Rotavator 7ft Heavy Duty (BK100422) for Dec 8–9.', 'info');
    db.prepare('INSERT INTO notifications (user_email,title,body,kind) VALUES (?,?,?,?)')
      .run('renter@agrirent.com', 'UPI Payout Settled 💰', '₹3,979 settled for booking BK100421 (0% platform commission).', 'success');
  }

  if (db.prepare('SELECT COUNT(*) v FROM messages').get().v === 0) {
    db.prepare('INSERT INTO messages (from_email,from_name,to_email,equip_id,equip_name,body) VALUES (?,?,?,?,?,?)')
      .run('demo@agrirent.com', 'Demo Farmer', 'renter@agrirent.com', 'eq-tractor-jd', 'John Deere 5075E Tractor – 75HP', 'Namaste ji, please send the tractor by 7:00 AM near Jagraon canal gate.');
    db.prepare('INSERT INTO messages (from_email,from_name,to_email,equip_id,equip_name,body) VALUES (?,?,?,?,?,?)')
      .run('renter@agrirent.com', 'Harpreet Equipment Rentals', 'demo@agrirent.com', 'eq-tractor-jd', 'John Deere 5075E Tractor – 75HP', 'Sure Ramesh ji, Gurpreet Singh will reach with full tank by 6:45 AM.');
  }
}
seed();
module.exports = db;
