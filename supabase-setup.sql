-- ═══════════════════════════════════════════════
-- BALAY ISABEL — Supabase Database Setup
-- Run this in your Supabase SQL Editor
-- ═══════════════════════════════════════════════

-- 1. Settings table (stores pricing, rules, contact info)
CREATE TABLE settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  packages JSONB DEFAULT '[]',
  extra_guest_fee INTEGER DEFAULT 300,
  night_diff_percent INTEGER DEFAULT 20,
  admin_password TEXT DEFAULT 'balayisabel2024',
  contact_number TEXT DEFAULT '',
  fb_page TEXT DEFAULT '',
  default_checkin_time TEXT DEFAULT '2:00 PM',
  default_checkout_time TEXT DEFAULT '12:00 PM',
  house_rules JSONB DEFAULT '[]',
  cancellation_policy JSONB DEFAULT '[]',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Bookings table
CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  name TEXT,
  email TEXT,
  phone TEXT,
  check_in DATE,
  check_out DATE,
  check_in_time TEXT,
  check_out_time TEXT,
  package_id INTEGER,
  package_name TEXT,
  num_guests INTEGER,
  extra_guests INTEGER DEFAULT 0,
  special_req TEXT,
  base_per_night INTEGER,
  extra_per_night INTEGER,
  total_per_night INTEGER,
  nights INTEGER,
  total_price INTEGER,
  amount_paid INTEGER,
  payment_type TEXT,
  proof_data TEXT,
  proof_name TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Blocked dates table
CREATE TABLE blocked_dates (
  id SERIAL PRIMARY KEY,
  date DATE UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Enable Row Level Security (RLS) — allow public read/write for now
-- In production, you should restrict this further!

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;

-- Allow public access (since customers need to create bookings)
CREATE POLICY "Allow all on settings" ON settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on bookings" ON bookings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on blocked_dates" ON blocked_dates FOR ALL USING (true) WITH CHECK (true);

-- 5. Insert default settings
INSERT INTO settings (id, packages, extra_guest_fee, night_diff_percent, admin_password, contact_number, fb_page, default_checkin_time, default_checkout_time, house_rules, cancellation_policy)
VALUES (
  1,
  '[{"id":1,"name":"Couple","guests":2,"price":3500,"emoji":"💑"},{"id":2,"name":"Trio","guests":3,"price":4500,"emoji":"👫"},{"id":3,"name":"Squad","guests":5,"price":6000,"emoji":"🤙"},{"id":4,"name":"Dabarkads","guests":10,"price":9000,"emoji":"🎉"},{"id":5,"name":"Family Dabarkads","guests":16,"price":14000,"emoji":"👨‍👩‍👧‍👦"}]',
  300,
  20,
  'balayisabel2024',
  '09XX XXX XXXX',
  'https://facebook.com/BalayIsabel',
  '2:00 PM',
  '12:00 PM',
  '["No smoking inside the villa","No pets allowed","Quiet hours from 10:00 PM to 7:00 AM","No outside visitors without prior approval","Keep the villa clean","No illegal activities","Maximum capacity must be followed","Conserve water and electricity","Report any damages immediately","Dispose of trash properly before check-out"]',
  '["Full refund if cancelled 7+ days before check-in","50% refund if cancelled 3-6 days before check-in","No refund within 48 hours of check-in","No-shows will not be refunded","Rescheduling allowed up to 3 days before, subject to availability"]'
);
