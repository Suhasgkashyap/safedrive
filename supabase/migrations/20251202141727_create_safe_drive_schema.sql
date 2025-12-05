/*
  # Safe Drive Transportation System - Database Schema

  ## Overview
  This migration creates the complete database schema for the Safe Drive platform,
  an AI & IoT enabled smart transportation system with parking, safety, pollution,
  and navigation features.

  ## New Tables

  ### 1. `parking_locations`
  Stores parking facility information with real-time availability
  - `id` (uuid, primary key)
  - `name` (text) - Parking facility name
  - `address` (text) - Full address
  - `latitude` (numeric) - GPS latitude
  - `longitude` (numeric) - GPS longitude
  - `total_spots` (integer) - Total parking capacity
  - `available_spots` (integer) - Current available spots
  - `price_per_hour` (numeric) - Hourly parking rate
  - `accepts_digital_payment` (boolean) - Digital payment support
  - `last_updated` (timestamptz) - Last availability update
  - `created_at` (timestamptz) - Record creation time

  ### 2. `hazards`
  Road safety hazards including accidents, potholes, and roadblocks
  - `id` (uuid, primary key)
  - `type` (text) - hazard type: 'accident', 'pothole', 'roadblock', 'construction'
  - `severity` (text) - 'low', 'medium', 'high', 'critical'
  - `latitude` (numeric) - GPS latitude
  - `longitude` (numeric) - GPS longitude
  - `description` (text) - Hazard details
  - `reported_by` (uuid) - User who reported (nullable)
  - `verified` (boolean) - Admin verification status
  - `active` (boolean) - Whether hazard is still present
  - `reported_at` (timestamptz) - When hazard was reported
  - `resolved_at` (timestamptz) - When hazard was resolved (nullable)

  ### 3. `pollution_data`
  Air and noise pollution measurements by location
  - `id` (uuid, primary key)
  - `latitude` (numeric) - GPS latitude
  - `longitude` (numeric) - GPS longitude
  - `area_name` (text) - Location identifier
  - `aqi` (integer) - Air Quality Index (0-500)
  - `pm25` (numeric) - PM2.5 particulate matter
  - `pm10` (numeric) - PM10 particulate matter
  - `noise_level` (numeric) - Noise level in decibels
  - `pollution_level` (text) - 'good', 'moderate', 'unhealthy', 'hazardous'
  - `measured_at` (timestamptz) - Measurement timestamp
  - `created_at` (timestamptz) - Record creation time

  ### 4. `routes`
  Saved and recommended routes with optimization metrics
  - `id` (uuid, primary key)
  - `user_id` (uuid) - User who saved route (nullable)
  - `name` (text) - Route name/description
  - `start_lat` (numeric) - Starting point latitude
  - `start_lng` (numeric) - Starting point longitude
  - `end_lat` (numeric) - Destination latitude
  - `end_lng` (numeric) - Destination longitude
  - `waypoints` (jsonb) - Route waypoints array
  - `distance_km` (numeric) - Total distance
  - `estimated_time_min` (integer) - Estimated travel time
  - `safety_score` (numeric) - Safety rating (0-100)
  - `pollution_score` (numeric) - Pollution exposure (0-100, lower is better)
  - `route_type` (text) - 'fastest', 'safest', 'eco_friendly', 'balanced'
  - `created_at` (timestamptz) - Route creation time

  ### 5. `users`
  User accounts for the platform
  - `id` (uuid, primary key, references auth.users)
  - `email` (text) - User email
  - `full_name` (text) - User's full name
  - `phone` (text) - Contact number (nullable)
  - `preferences` (jsonb) - User preferences for routing
  - `created_at` (timestamptz) - Account creation time
  - `updated_at` (timestamptz) - Last profile update

  ## Security
  - Enable Row Level Security (RLS) on all tables
  - Public read access for parking, hazards, and pollution data
  - Authenticated users can report hazards and save routes
  - Users can only modify their own data

  ## Indexes
  - Geospatial indexes for location-based queries
  - Status indexes for filtering active data
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  phone text,
  preferences jsonb DEFAULT '{"route_preference": "balanced", "avoid_tolls": false}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create parking_locations table
CREATE TABLE IF NOT EXISTS parking_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  latitude numeric(10, 8) NOT NULL,
  longitude numeric(11, 8) NOT NULL,
  total_spots integer NOT NULL DEFAULT 0,
  available_spots integer NOT NULL DEFAULT 0,
  price_per_hour numeric(10, 2) NOT NULL DEFAULT 0,
  accepts_digital_payment boolean DEFAULT true,
  last_updated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create hazards table
CREATE TABLE IF NOT EXISTS hazards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('accident', 'pothole', 'roadblock', 'construction')),
  severity text NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  latitude numeric(10, 8) NOT NULL,
  longitude numeric(11, 8) NOT NULL,
  description text NOT NULL,
  reported_by uuid REFERENCES users(id) ON DELETE SET NULL,
  verified boolean DEFAULT false,
  active boolean DEFAULT true,
  reported_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

-- Create pollution_data table
CREATE TABLE IF NOT EXISTS pollution_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  latitude numeric(10, 8) NOT NULL,
  longitude numeric(11, 8) NOT NULL,
  area_name text NOT NULL,
  aqi integer NOT NULL DEFAULT 0,
  pm25 numeric(10, 2) DEFAULT 0,
  pm10 numeric(10, 2) DEFAULT 0,
  noise_level numeric(10, 2) DEFAULT 0,
  pollution_level text NOT NULL DEFAULT 'good' CHECK (pollution_level IN ('good', 'moderate', 'unhealthy', 'hazardous')),
  measured_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create routes table
CREATE TABLE IF NOT EXISTS routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  start_lat numeric(10, 8) NOT NULL,
  start_lng numeric(11, 8) NOT NULL,
  end_lat numeric(10, 8) NOT NULL,
  end_lng numeric(11, 8) NOT NULL,
  waypoints jsonb DEFAULT '[]'::jsonb,
  distance_km numeric(10, 2) NOT NULL,
  estimated_time_min integer NOT NULL,
  safety_score numeric(5, 2) DEFAULT 50,
  pollution_score numeric(5, 2) DEFAULT 50,
  route_type text NOT NULL DEFAULT 'balanced' CHECK (route_type IN ('fastest', 'safest', 'eco_friendly', 'balanced')),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_parking_location ON parking_locations(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_parking_available ON parking_locations(available_spots) WHERE available_spots > 0;
CREATE INDEX IF NOT EXISTS idx_hazards_location ON hazards(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_hazards_active ON hazards(active) WHERE active = true;
CREATE INDEX IF NOT EXISTS idx_pollution_location ON pollution_data(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_pollution_recent ON pollution_data(measured_at DESC);
CREATE INDEX IF NOT EXISTS idx_routes_user ON routes(user_id);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE parking_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE hazards ENABLE ROW LEVEL SECURITY;
ALTER TABLE pollution_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- RLS Policies for parking_locations (public read)
CREATE POLICY "Anyone can view parking locations"
  ON parking_locations FOR SELECT
  TO public
  USING (true);

-- RLS Policies for hazards
CREATE POLICY "Anyone can view active hazards"
  ON hazards FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can report hazards"
  ON hazards FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update own hazard reports"
  ON hazards FOR UPDATE
  TO authenticated
  USING (reported_by = auth.uid())
  WITH CHECK (reported_by = auth.uid());

-- RLS Policies for pollution_data (public read)
CREATE POLICY "Anyone can view pollution data"
  ON pollution_data FOR SELECT
  TO public
  USING (true);

-- RLS Policies for routes
CREATE POLICY "Users can view own routes"
  ON routes FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR user_id IS NULL);

CREATE POLICY "Users can create routes"
  ON routes FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid() OR user_id IS NULL);

CREATE POLICY "Users can update own routes"
  ON routes FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own routes"
  ON routes FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());
