-- ====================================================================
-- SUPABASE MIGRATION SCRIPT FOR YELAUN ORDER HISTORY & PAYMENT SYSTEM
-- ====================================================================
-- Run this script in the Supabase SQL Editor to configure your database.

-- 1. Create the orders table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status text DEFAULT 'Dalam Antrean' NOT NULL,
  total_price numeric NOT NULL,
  service_name text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS) on orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Create RLS Select Policy for orders (users can only read their own orders)
CREATE POLICY "Users can view their own orders."
  ON public.orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Create RLS Insert Policy for orders (users can only insert their own orders)
CREATE POLICY "Users can insert their own orders."
  ON public.orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 2. Add yelaun_pay and points columns to public.profiles table
-- Default balance is set to 150000 (Rp 150.000) for testing/gimmick purposes
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS yelaun_pay numeric DEFAULT 150000;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS points integer DEFAULT 0;
