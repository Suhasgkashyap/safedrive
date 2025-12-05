import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Graceful fallback so the demo still works without env vars
const buildFallbackClient = () => {
  const noopPromise = async () => ({ data: [], error: null });
  return {
    from: () => ({
      select: noopPromise,
      order: noopPromise,
      eq: noopPromise,
      limit: noopPromise,
      insert: noopPromise,
    }),
    channel: () => ({
      on: () => ({ subscribe: () => ({ unsubscribe: () => {} }) }),
      subscribe: () => ({ unsubscribe: () => {} }),
    }),
  } as any;
};

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : buildFallbackClient();

export type ParkingLocation = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  total_spots: number;
  available_spots: number;
  price_per_hour: number;
  accepts_digital_payment: boolean;
  last_updated: string;
};

export type Hazard = {
  id: string;
  type: 'accident' | 'pothole' | 'roadblock' | 'construction';
  severity: 'low' | 'medium' | 'high' | 'critical';
  latitude: number;
  longitude: number;
  description: string;
  verified: boolean;
  active: boolean;
  reported_at: string;
};

export type PollutionData = {
  id: string;
  area_name: string;
  latitude: number;
  longitude: number;
  aqi: number;
  pm25: number;
  pm10: number;
  noise_level: number;
  pollution_level: 'good' | 'moderate' | 'unhealthy' | 'hazardous';
  measured_at: string;
};

export type Route = {
  id: string;
  name: string;
  start_lat: number;
  start_lng: number;
  end_lat: number;
  end_lng: number;
  distance_km: number;
  estimated_time_min: number;
  safety_score: number;
  pollution_score: number;
  route_type: 'fastest' | 'safest' | 'eco_friendly' | 'shortest' | 'balanced';
  created_at: string;
};
