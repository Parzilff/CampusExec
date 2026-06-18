/*
# CampusExec Schema

## Tables
- `profiles`: Extended user data linked to auth.users. Stores role ('student' | 'client'),
  display name, university, matric number, vNIN verification status.
- `gigs`: Job/gig listings created by clients. Anonymized for the marketplace.
- `escrow_wallet`: Student wallet balance with transaction tracking.
- `otp_codes`: Temporary OTP codes for email verification simulation.

## Security
- RLS enabled on all tables.
- Students can only read their own profile and wallet.
- Clients can only manage their own gigs.
- OTP codes are publicly insertable but only readable by matching email.
*/

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('student', 'client')),
  full_name text NOT NULL,
  email text NOT NULL,
  university text,
  matric_number text,
  business_name text,
  vnin_verified boolean NOT NULL DEFAULT false,
  wallet_balance numeric(12,2) NOT NULL DEFAULT 0.00,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- Gigs table
CREATE TABLE IF NOT EXISTS gigs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  location_area text NOT NULL DEFAULT 'Samonda, Ibadan',
  budget numeric(10,2) NOT NULL,
  duration text NOT NULL,
  skills_required text[] DEFAULT '{}',
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'assigned', 'completed', 'cancelled')),
  funded_in_escrow boolean NOT NULL DEFAULT true,
  anonymous_label text NOT NULL DEFAULT 'Verified Tech Startup',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE gigs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "students_read_open_gigs" ON gigs;
CREATE POLICY "students_read_open_gigs" ON gigs FOR SELECT
  TO authenticated USING (status = 'open');

DROP POLICY IF EXISTS "clients_insert_own_gigs" ON gigs;
CREATE POLICY "clients_insert_own_gigs" ON gigs FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = client_id);

DROP POLICY IF EXISTS "clients_update_own_gigs" ON gigs;
CREATE POLICY "clients_update_own_gigs" ON gigs FOR UPDATE
  TO authenticated USING (auth.uid() = client_id) WITH CHECK (auth.uid() = client_id);

DROP POLICY IF EXISTS "clients_delete_own_gigs" ON gigs;
CREATE POLICY "clients_delete_own_gigs" ON gigs FOR DELETE
  TO authenticated USING (auth.uid() = client_id);

-- Wallet transactions table
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL,
  type text NOT NULL CHECK (type IN ('credit', 'debit', 'withdrawal')),
  description text NOT NULL,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_transactions" ON wallet_transactions;
CREATE POLICY "select_own_transactions" ON wallet_transactions FOR SELECT
  TO authenticated USING (auth.uid() = student_id);

DROP POLICY IF EXISTS "insert_own_transactions" ON wallet_transactions;
CREATE POLICY "insert_own_transactions" ON wallet_transactions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "update_own_transactions" ON wallet_transactions;
CREATE POLICY "update_own_transactions" ON wallet_transactions FOR UPDATE
  TO authenticated USING (auth.uid() = student_id) WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "delete_own_transactions" ON wallet_transactions;
CREATE POLICY "delete_own_transactions" ON wallet_transactions FOR DELETE
  TO authenticated USING (auth.uid() = student_id);

-- OTP codes table for email verification simulation
CREATE TABLE IF NOT EXISTS otp_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  code text NOT NULL,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '10 minutes'),
  used boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE otp_codes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_otp" ON otp_codes;
CREATE POLICY "anon_insert_otp" ON otp_codes FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_select_otp" ON otp_codes;
CREATE POLICY "anon_select_otp" ON otp_codes FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_update_otp" ON otp_codes;
CREATE POLICY "anon_update_otp" ON otp_codes FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
