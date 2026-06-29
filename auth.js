'use strict';

const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'data.sqlite');
const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name          TEXT,
    created_at    TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS services (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT NOT NULL,
    summary     TEXT,
    description TEXT,
    icon        TEXT,
    image       TEXT,
    sort_order  INTEGER DEFAULT 0,
    is_active   INTEGER DEFAULT 1,
    created_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS doctors (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT NOT NULL,
    qualification  TEXT,
    specialization TEXT,
    bio            TEXT,
    image          TEXT,
    sort_order     INTEGER DEFAULT 0,
    is_active      INTEGER DEFAULT 1,
    created_at     TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS gallery (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT,
    image      TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    location   TEXT,
    rating     INTEGER DEFAULT 5,
    text       TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active  INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT NOT NULL,
    phone          TEXT NOT NULL,
    email          TEXT,
    service        TEXT,
    preferred_date TEXT,
    message        TEXT,
    status         TEXT DEFAULT 'new',
    created_at     TEXT DEFAULT (datetime('now'))
  );
`);

// ---------------------------------------------------------------------------
// Settings helpers
// ---------------------------------------------------------------------------
const upsertSetting = db.prepare(
  `INSERT INTO settings (key, value) VALUES (?, ?)
   ON CONFLICT(key) DO UPDATE SET value = excluded.value`
);

function setSetting(key, value) {
  upsertSetting.run(key, value == null ? '' : String(value));
}

function getSettings() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const out = {};
  for (const r of rows) out[r.key] = r.value;
  return out;
}

// ---------------------------------------------------------------------------
// Seed (only runs the first time the DB is created)
// ---------------------------------------------------------------------------
function seed() {
  const already = db.prepare('SELECT COUNT(*) AS c FROM settings').get().c;
  if (already > 0) return;

  console.log('Seeding database with initial Hammam Dawakhana data...');

  const defaults = {
    site_name: 'Hammam Dawakhana',
    site_name_suffix: '®',
    site_name_hindi: 'हम्माम दवाख़ाना',
    tagline: 'Trusted Healing Since 1860',
    established_year: '1860',

    phone_primary: '094152 16866',
    phone_secondary: '85742 16866',
    phone_tertiary: '96484 64880',
    whatsapp: '919415216866',

    email: 'hammamdawakhana@gmail.com',
    address: 'Anand Prasad Banerjee Rd, Johnston Ganj, Miurabad',
    city: 'Prayagraj',
    state: 'Uttar Pradesh',
    pincode: '211003',

    map_embed: 'https://www.google.com/maps?q=Hammam+Dawakhana+Johnston+Ganj+Prayagraj&output=embed',

    hours_weekday: 'Monday – Saturday: 8:00 AM – 6:00 PM',
    hours_sunday: 'Sunday: 8:00 AM – 4:00 PM',
    hours_note: 'Walk-ins welcome. Call ahead to confirm doctor availability.',

    facebook: 'https://www.facebook.com/hammamdawakhana',
    instagram: '',
    youtube: '',

    google_rating: '5.0',
    google_reviews_count: '832',
    google_profile_url: '',

    hero_eyebrow: 'Established 1860 · Prayagraj',
    hero_title: 'Time-honoured healing for chronic & critical illness',
    hero_subtitle:
      'For over 166 years, Hammam Dawakhana has cared for families across North India — combining the wisdom of traditional Unani medicine with attentive, modern clinical care.',
    hero_cta: 'Book an appointment',

    about_title: 'A legacy of healing, 166 years and counting',
    about_text:
      'Founded in 1860, Hammam Dawakhana® is one of Prayagraj\u2019s oldest and most respected medical institutions. Across five generations, our hakims and physicians have treated chronic and critical conditions with a patient-first philosophy rooted in the Unani tradition.',
    about_text_2:
      'We believe lasting recovery comes from understanding the whole person — not just the symptom. Every patient receives a careful consultation, an honest assessment, and a treatment plan built around their life and their goals.',

    mission:
      'To provide affordable, compassionate and effective care for chronic and difficult illnesses, honouring a 166-year tradition of trust.',
    vision:
      'To remain North India\u2019s most trusted name in traditional and integrative medicine for generations to come.',

    footer_text:
      'Hammam Dawakhana® has served the people of Prayagraj and beyond since 1860. We are committed to honest, careful, and respectful care for every patient who walks through our doors.',

    medical_disclaimer:
      'The information on this website is for general guidance only and is not a substitute for professional medical advice, diagnosis or treatment. Always consult a qualified physician.',
  };

  for (const [k, v] of Object.entries(defaults)) setSetting(k, v);

  // Default admin account
  const passwordHash = bcrypt.hashSync('admin123', 10);
  db.prepare(
    'INSERT INTO admin_users (username, password_hash, name) VALUES (?, ?, ?)'
  ).run('admin', passwordHash, 'Administrator');

  // Services
  const services = [
    ['General Medicine', 'Everyday illnesses, fevers, infections and routine consultations under experienced physicians.', 'For coughs, fevers, infections, weakness and the common conditions of daily life, our physicians offer careful diagnosis and clear, practical treatment plans.', 'stethoscope'],
    ['Chronic Disease Care', 'Long-term, structured care for persistent and difficult-to-treat conditions.', 'Chronic illness needs patience and a steady hand. We build long-term treatment plans, monitor progress, and adjust care so you can live well over time.', 'heart-pulse'],
    ['Skin & Hair Care', 'Treatment for skin conditions, allergies, hair fall and related concerns.', 'From stubborn skin conditions and allergies to hair fall and scalp problems, we offer time-tested remedies alongside modern guidance.', 'leaf'],
    ['Digestive & Liver Care', 'Care for acidity, indigestion, liver health and gastric complaints.', 'Persistent acidity, indigestion, gas and liver-related concerns are treated with diet guidance and remedies suited to your constitution.', 'flask'],
    ['Joint & Bone Care', 'Relief and management for joint pain, arthritis and mobility issues.', 'Joint pain and arthritis can quietly limit your life. Our approach focuses on reducing pain, protecting mobility and improving day-to-day comfort.', 'bone'],
    ['Respiratory Care', 'Support for asthma, allergies and recurring respiratory problems.', 'For asthma, breathlessness, recurring cough and seasonal respiratory trouble, we provide supportive care aimed at long-term relief.', 'lungs'],
    ['Men\u2019s & Women\u2019s Wellness', 'Confidential consultation and care for general and reproductive wellness.', 'Discreet, respectful consultation for general wellness and reproductive health concerns, in a private and comfortable setting.', 'shield'],
    ['Diabetes & Metabolic Care', 'Guidance and management for diabetes and metabolic conditions.', 'Living with diabetes or a metabolic condition takes daily care. We help you manage it with diet, lifestyle guidance and regular monitoring.', 'droplet'],
  ];
  const insService = db.prepare(
    'INSERT INTO services (title, summary, description, icon, sort_order) VALUES (?, ?, ?, ?, ?)'
  );
  services.forEach((s, i) => insService.run(s[0], s[1], s[2], s[3], i));

  // Doctors
  const doctors = [
    ['Hakim (Dr.) Hammam', 'B.U.M.S., Unani Physician', 'Chronic & Critical Illness', 'A senior physician carrying forward the Hammam Dawakhana tradition, with decades of experience treating long-standing and complex conditions.', ''],
    ['Resident Physician', 'General Medicine', 'General & Family Medicine', 'Our resident physician handles day-to-day consultations, follow-ups and routine care for patients of all ages.', ''],
  ];
  const insDoctor = db.prepare(
    'INSERT INTO doctors (name, qualification, specialization, bio, image, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
  );
  doctors.forEach((d, i) => insDoctor.run(d[0], d[1], d[2], d[3], d[4], i));

  // Testimonials
  const testimonials = [
    ['Aamir K.', 'Prayagraj', 5, 'My family has trusted Hammam Dawakhana for three generations. The doctors take time to listen and the treatment genuinely works.'],
    ['Priya S.', 'Naini', 5, 'I had been struggling with a chronic problem for years. The care here was patient and honest, and I finally saw real improvement.'],
    ['Mohammed R.', 'Allahabad', 5, 'A historic place with a personal touch. They never rush you and the prices are very fair. Highly recommended.'],
    ['Sunita D.', 'Jhusi', 5, 'Clean, well-managed and very professional. The staff is polite and the doctor explained everything clearly.'],
  ];
  const insTesti = db.prepare(
    'INSERT INTO testimonials (name, location, rating, text, sort_order) VALUES (?, ?, ?, ?, ?)'
  );
  testimonials.forEach((t, i) => insTesti.run(t[0], t[1], t[2], t[3], i));

  console.log('Seed complete. Admin login -> username: admin  password: admin123');
}

seed();

module.exports = { db, getSettings, setSetting };
