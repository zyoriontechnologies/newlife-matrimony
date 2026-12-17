-- NewLife Matrimony — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL UNIQUE,
  whatsapp TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('Male', 'Female')),
  dob DATE NOT NULL,
  marital_status TEXT NOT NULL CHECK (marital_status IN ('Never married', 'Divorced', 'Widowed')),
  region TEXT NOT NULL CHECK (region IN (
    'Tamil Nadu',
    'Kerala',
    'Karnataka',
    'Andhra Pradesh / Telangana',
    'Pondicherry',
    'North India'
  )),
  religion TEXT NOT NULL,
  caste TEXT NOT NULL,
  subcaste TEXT NOT NULL DEFAULT '',
  education TEXT NOT NULL,
  occupation TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  photo_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_gender_region ON public.profiles (gender, region);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles (phone);

-- 2. Subscriptions table (Gold, Diamond, Platinum)
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_code TEXT NOT NULL CHECK (plan_code IN ('gold', 'diamond', 'platinum')),
  total_credits INTEGER NOT NULL,
  remaining_credits INTEGER NOT NULL,
  amount_inr INTEGER NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  razorpay_order_id TEXT NOT NULL,
  razorpay_payment_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'exhausted', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user_status ON public.subscriptions (user_id, status, expires_at);

-- 3. Contact Unlocks table (30-day visibility window per unlocked profile)
CREATE TABLE IF NOT EXISTS public.contact_unlocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('silver_direct', 'plan_credit')),
  subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contact_unlocks_lookup
  ON public.contact_unlocks (viewer_id, target_profile_id, expires_at DESC);

-- 4. Payments ledger
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_code TEXT NOT NULL CHECK (plan_code IN ('silver', 'gold', 'diamond', 'platinum')),
  target_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  amount_inr INTEGER NOT NULL,
  razorpay_order_id TEXT NOT NULL,
  razorpay_payment_id TEXT,
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'paid', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Storage Bucket for Profile Photos
-- In Supabase Dashboard -> Storage, create a public bucket named: profile-photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-photos', 'profile-photos', true)
ON CONFLICT (id) DO NOTHING;
