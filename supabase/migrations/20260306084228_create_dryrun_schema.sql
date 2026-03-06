/*
  # DryRunAI Database Schema

  1. New Tables
    - `simulations`
      - `id` (uuid, primary key)
      - `product_name` (text)
      - `product_description` (text)
      - `target_market` (text)
      - `price_range` (text)
      - `scenario_type` (text)
      - `industry_domain` (text)
      - `product_image_url` (text, optional)
      - `best_variant_id` (uuid, optional)
      - `overall_score` (numeric)
      - `status` (text) - 'pending', 'processing', 'completed', 'failed'
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `variants`
      - `id` (uuid, primary key)
      - `simulation_id` (uuid, foreign key)
      - `variant_name` (text)
      - `description` (text)
      - `image_url` (text, optional)
      - `sentiment_score` (numeric)
      - `purchase_likelihood` (numeric)
      - `risk_score` (numeric)
      - `overall_score` (numeric)
      - `created_at` (timestamptz)
    
    - `personas`
      - `id` (uuid, primary key)
      - `simulation_id` (uuid, foreign key)
      - `persona_name` (text)
      - `profile_description` (text)
      - `feedback` (text)
      - `purchase_likelihood` (numeric)
      - `created_at` (timestamptz)
    
    - `insights`
      - `id` (uuid, primary key)
      - `simulation_id` (uuid, foreign key)
      - `strengths` (text[])
      - `risks` (text[])
      - `recommendations` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for public access (since no auth is implemented yet)
*/

-- Create simulations table
CREATE TABLE IF NOT EXISTS simulations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_name text NOT NULL,
  product_description text NOT NULL,
  target_market text NOT NULL,
  price_range text NOT NULL,
  scenario_type text NOT NULL,
  industry_domain text NOT NULL,
  product_image_url text,
  best_variant_id uuid,
  overall_score numeric DEFAULT 0,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create variants table
CREATE TABLE IF NOT EXISTS variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  simulation_id uuid REFERENCES simulations(id) ON DELETE CASCADE,
  variant_name text NOT NULL,
  description text NOT NULL,
  image_url text,
  sentiment_score numeric DEFAULT 0,
  purchase_likelihood numeric DEFAULT 0,
  risk_score numeric DEFAULT 0,
  overall_score numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create personas table
CREATE TABLE IF NOT EXISTS personas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  simulation_id uuid REFERENCES simulations(id) ON DELETE CASCADE,
  persona_name text NOT NULL,
  profile_description text NOT NULL,
  feedback text NOT NULL,
  purchase_likelihood numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create insights table
CREATE TABLE IF NOT EXISTS insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  simulation_id uuid REFERENCES simulations(id) ON DELETE CASCADE,
  strengths text[] DEFAULT '{}',
  risks text[] DEFAULT '{}',
  recommendations text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE simulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE personas ENABLE ROW LEVEL SECURITY;
ALTER TABLE insights ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (no auth for now)
CREATE POLICY "Allow public read access to simulations"
  ON simulations FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to simulations"
  ON simulations FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update to simulations"
  ON simulations FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to variants"
  ON variants FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to variants"
  ON variants FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public read access to personas"
  ON personas FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to personas"
  ON personas FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public read access to insights"
  ON insights FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to insights"
  ON insights FOR INSERT
  TO anon
  WITH CHECK (true);

