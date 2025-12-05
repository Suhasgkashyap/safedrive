import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigation, Clock, TrendingUp, Shield, Leaf, Zap } from 'lucide-react';
import { supabase, type Route } from '../lib/supabase';
import { useTheme } from '../lib/ThemeContext';

/** Colors exposed for the map renderer */
export const routeColors: Record<string, string> = {
  fastest: '#007bff',
  safest: '#ff0000',
  eco_friendly: '#00aa44',
  shortest: '#ff69b4',
  balanced: '#9b59b6',
};

export default function SmartNavigation({ onShowRoute }: { onShowRoute?: (routeOrRoutes: Route | Route[]) => void }) {
  const { isDarkTheme } = useTheme();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchFrom, setSearchFrom] = useState<string>('');
  const [searchTo, setSearchTo] = useState<string>('');
  const [searching, setSearching] = useState<boolean>(false);
  const [lastGeocode, setLastGeocode] = useState<{ from?: {lat:number;lng:number}, to?: {lat:number;lng:number}, routeId?: string } | null>(null);

  const presetPlaces = useMemo(() => [
    { name: 'Shivamogga Bus Stand', lat: 13.9299, lng: 75.5681 },
    { name: 'Bhadravati Town', lat: 13.8480, lng: 75.7050 },
    { name: 'Sagara', lat: 14.1640, lng: 75.0200 },
    { name: 'Tirthahalli', lat: 13.6880, lng: 75.2450 },
    { name: 'Kadur', lat: 13.5539, lng: 76.0119 },
    { name: 'Chikmagalur', lat: 13.3161, lng: 75.7720 },
    { name: 'Kundapura', lat: 13.6290, lng: 74.6900 },
    { name: 'Udupi', lat: 13.3409, lng: 74.7421 },
  ], []);

  // store exact coords when user selects a preset (prevents geocoder confusion)
  const [fromCoords, setFromCoords] = useState<{lat:number,lng:number} | null>(null);
  const [toCoords, setToCoords] = useState<{lat:number,lng:number} | null>(null);

  useEffect(() => {
    fetchRoutes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('routes')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);
      if (error) throw error;
      setRoutes(data || []);
    } catch (err) {
      console.warn('Error fetching routes:', err);
      setRoutes([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredRoutes = selectedType === 'all' ? routes : routes.filter(r => r.route_type === selectedType);

  const getRouteIcon = (type: string) => {
    switch (type) {
      case 'fastest': return <Zap className="h-5 w-5" />;
      case 'safest': return <Shield className="h-5 w-5" />;
      case 'eco_friendly': return <Leaf className="h-5 w-5" />;
      case 'shortest': return <TrendingUp className="h-5 w-5" />;
      case 'balanced': return <TrendingUp className="h-5 w-5" />;
      default: return <Navigation className="h-5 w-5" />;
    }
  };

  const getRouteColor = (type: string) => {
    switch (type) {
      case 'fastest': return 'bg-blue-100 border-blue-300 text-blue-800';
      case 'safest': return 'bg-red-100 border-red-300 text-red-800';
      case 'eco_friendly': return 'bg-emerald-100 border-emerald-300 text-emerald-800';
      case 'shortest': return 'bg-pink-100 border-pink-300 text-pink-800';
      case 'balanced': return 'bg-purple-100 border-purple-300 text-purple-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  // geocode with preset fallback
  const geocode = useCallback(async (q: string) => {
    if (!q) throw new Error('empty_query');
    const preset = presetPlaces.find(p => p.name.toLowerCase() === q.toLowerCase());
    if (preset) return { lat: preset.lat, lng: preset.lng };

    const base = 'https://nominatim.openstreetmap.org/search';
    try {
      let res = await fetch(`${base}?format=json&limit=1&countrycodes=in&viewbox=74,18.5,78,11.5&bounded=1&q=${encodeURIComponent(q)}`);
      let json = await res.json();
      let item = json?.[0];
      if (item) return { lat: parseFloat(item.lat), lng: parseFloat(item.lon) };

      res = await fetch(`${base}?format=json&limit=1&q=${encodeURIComponent(q + ', Karnataka, India')}`);
      json = await res.json();
      item = json?.[0];
      if (item) return { lat: parseFloat(item.lat), lng: parseFloat(item.lon) };

      const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=1&bbox=74,11.5,78,18.5`;
      const r2 = await fetch(photonUrl);
      const j2 = await r2.json();
      const coords = j2?.features?.[0]?.geometry?.coordinates;
      if (Array.isArray(coords) && coords.length >= 2) {
        return { lat: parseFloat(coords[1]), lng: parseFloat(coords[0]) };
      }
    } catch (e) {
      console.warn('geocode error', e);
    }
    throw new Error('not_found');
  }, [presetPlaces]);

  /* -------------------------
     Helpers for alt generation
     ------------------------- */
  const haversineMeters = (aLat:number,aLng:number,bLat:number,bLng:number) => {
    const R = 6371000; const toRad = (d:number)=>d*Math.PI/180;
    const dLat = toRad(bLat-aLat), dLon = toRad(bLng-aLng);
    const lat1 = toRad(aLat), lat2 = toRad(bLat);
    const aa = Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
    return 2*R*Math.atan2(Math.sqrt(aa), Math.sqrt(1-aa));
  };
  const distanceOfGeoJson = (geo:any) => {
    try {
      if (!geo || !geo.coordinates) return 0;
      let total = 0; const coords = geo.coordinates;
      for (let i=1;i<coords.length;i++){
        const [lng1,lat1] = coords[i-1], [lng2,lat2] = coords[i];
        total += haversineMeters(lat1,lng1,lat2,lng2);
      }
      return total;
    } catch { return 0; }
  };

  const geometryFingerprint = (geo:any) => {
    if (!geo || !geo.coordinates) return 'empty';
    const total = Math.round(distanceOfGeoJson(geo)); // meters
    const start = geo.coordinates?.[0] || [];
    const end = geo.coordinates?.[geo.coordinates.length-1] || [];
    return `${total}|${(start[1]||0).toFixed(4)},${(start[0]||0).toFixed(4)}|${(end[1]||0).toFixed(4)},${(end[0]||0).toFixed(4)}`;
  };

  // aggressive alternative generation (many via-point attempts)
  const generateAlternatives = useCallback(async (
    from:{lat:number,lng:number}, to:{lat:number,lng:number}, type:string, maxAttempts=18
  ) => {
    const candidates: any[] = [];
    const fingerprints = new Set<string>();

    try {
      const base = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}`;
      const j = await (await fetch(`${base}?overview=full&geometries=geojson&alternatives=true${type==='safest' ? '&exclude=motorway' : ''}`)).json();
      const arr = j.routes || [];
      for (const a of arr) {
        const fp = geometryFingerprint(a.geometry);
        if (!fingerprints.has(fp)) { fingerprints.add(fp); candidates.push(a); }
      }
    } catch (e) { console.warn('primary osrm fail', e); }

    const FRACTIONS_BY_TYPE: Record<string, number[]> = {
      fastest: [0.2,0.4,0.6,0.8],
      shortest: [0.33,0.5,0.66],
      safest: [0.25,0.5,0.75],
      eco_friendly: [0.25,0.5,0.75],
      balanced: [0.2,0.4,0.6,0.8],
    };
    const OFFSETS_BY_TYPE: Record<string, number[]> = {
      fastest: [0.003, -0.003, 0.006],
      shortest: [0.02, -0.02, 0.04],
      safest: [0.03, -0.03, 0.06],
      eco_friendly: [0.01, -0.01, 0.03],
      balanced: [0.015, -0.015, 0.03],
    };

    const fractions = FRACTIONS_BY_TYPE[type] || [0.5];
    const offsets = OFFSETS_BY_TYPE[type] || [0.01, -0.01];

    let attempts = 0;
    outer: for (const frac of fractions) {
      const midLat = from.lat + (to.lat - from.lat)*frac;
      const midLng = from.lng + (to.lng - from.lng)*frac;
      const dLat = to.lat - from.lat;
      const dLng = to.lng - from.lng;
      const len = Math.sqrt(dLat*dLat + dLng*dLng) || 1;
      const ux = -dLat/len; const uy = dLng/len;

      for (const off of offsets) {
        for (let jitter = 0; jitter < 2; jitter++) {
          if (attempts++ >= maxAttempts) break outer;
          const jitterMag = (Math.random()-0.5)*(Math.abs(off)*0.5);
          const viaLat = midLat + ux * (off + jitterMag);
          const viaLng = midLng + uy * (off + jitterMag);
          try {
            const altUrl = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${viaLng},${viaLat};${to.lng},${to.lat}?overview=full&geometries=geojson&alternatives=false${type==='safest' ? '&exclude=motorway' : ''}`;
            const jr = await (await fetch(altUrl)).json();
            const arrAlt = jr.routes || [];
            for (const a of arrAlt) {
              const fp = geometryFingerprint(a.geometry);
              if (!fingerprints.has(fp)) {
                fingerprints.add(fp);
                candidates.push(a);
              }
            }
          } catch (e) {
            console.warn('alt fetch fail', e);
          }
          if (candidates.length >= 5) break outer;
        }
      }
    }

    if (candidates.length === 0) {
      try {
        const url2 = `https://routing.openstreetmap.de/routed-car/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson&alternatives=true`;
        const j2 = await (await fetch(url2)).json();
        const arr2 = j2.routes || [];
        for (const a of arr2) {
          const fp = geometryFingerprint(a.geometry);
          if (!fingerprints.has(fp)) { fingerprints.add(fp); candidates.push(a); }
        }
      } catch (e) { /* ignore */ }
    }

    const normalized = candidates.map((c:any) => ({
      distance: c.distance || distanceOfGeoJson(c.geometry) || 0,
      duration: c.duration || 0,
      geometry: c.geometry || null,
      raw: c,
    }));
    console.log(`[generateAlternatives] type=${type} candidates:`, normalized.map(n => ({ d: Math.round(n.distance), t: Math.round(n.duration) })));
    return normalized;
  }, []);

  // select best candidate by type
  const selectCandidateForType = useCallback((cands:any[], type:string) => {
    if (!cands || cands.length === 0) return null;
    // coarse dedupe by distance
    const uniq: any[] = [];
    const seenDist: number[] = [];
    for (const c of cands) {
      const d = Math.round(c.distance || 0);
      if (!seenDist.some(s => Math.abs(s - d) < 25)) { uniq.push(c); seenDist.push(d); }
    }
    const arr = uniq.length ? uniq : cands;

    let chosen = arr[0];
    if (type === 'fastest') chosen = arr.reduce((a:any,b:any) => (a.duration <= b.duration ? a : b));
    else if (type === 'shortest') chosen = arr.reduce((a:any,b:any) => (a.distance <= b.distance ? a : b));
    else if (type === 'safest') chosen = arr.reduce((a:any,b:any) => (a.duration <= b.duration ? a : b));
    else if (type === 'eco_friendly') {
      chosen = arr.slice().sort((a:any,b:any) => ((a.distance||0) + ((a.duration||0)/60)*0.01) - ((b.distance||0) + ((b.duration||0)/60)*0.01))[0];
    } else if (type === 'balanced') {
      chosen = arr.slice().sort((a:any,b:any) => ((a.distance||0)*0.7 + (a.duration||0)*0.3) - ((b.distance||0)*0.7 + (b.duration||0)*0.3))[0];
    }
    return chosen;
  }, []);

  // create up to N route objects for a given type
  const computeMultipleRoutesForType = useCallback(async (from:{lat:number,lng:number}, to:{lat:number,lng:number}, type:string, maxCandidates = 3) : Promise<Route[]> => {
    const raw = await generateAlternatives(from, to, type, 20);
    if (!raw || raw.length === 0) throw new Error('no_candidates');

    // sort by the type rule (but keep multiple)
    const sorted = raw.slice().sort((a:any,b:any) => {
      if (type === 'fastest') return (a.duration||0) - (b.duration||0);
      if (type === 'shortest') return (a.distance||0) - (b.distance||0);
      if (type === 'eco_friendly') return ((a.distance||0) + ((a.duration||0)/60)*0.01) - ((b.distance||0) + ((b.duration||0)/60)*0.01);
      if (type === 'balanced') return ((a.distance||0)*0.7 + (a.duration||0)*0.3) - ((b.distance||0)*0.7 + (b.duration||0)*0.3);
      return (a.duration||0) - (b.duration||0);
    });

    const seen = new Set<string>();
    const results: Route[] = [];
    for (const c of sorted) {
      const fp = `${Math.round((c.distance||0))}` + '|' + (c.geometry ? geometryFingerprint(c.geometry) : 'no-geo');
      if (seen.has(fp)) continue;
      seen.add(fp);
      const route: Route = {
        id: `search-${type}-${Date.now()}-${results.length}`,
        name: `${searchFrom} to ${searchTo} (${type.replace('_',' ')})${results.length>0 ? ` — alt ${results.length}` : ''}`,
        start_lat: from.lat, start_lng: from.lng,
        end_lat: to.lat, end_lng: to.lng,
        waypoints: [],
        distance_km: Number(((c.distance||0)/1000).toFixed(2)),
        estimated_time_min: Math.round((c.duration||0)/60),
        safety_score: type === 'safest' ? 92 : type === 'eco_friendly' ? 88 : 85,
        pollution_score: type === 'eco_friendly' ? 25 : 35,
        route_type: type as any,
        geometry: c.geometry as any,
        created_at: new Date().toISOString(),
      } as Route;
      results.push(route);
      if (results.length >= maxCandidates) break;
    }

    // if nothing, fall back to single best from earlier selection logic
    if (results.length === 0) {
      const singleCandidate = selectCandidateForType(raw, type);
      if (singleCandidate) {
        results.push({
          id: `search-${type}-${Date.now()}-0`,
          name: `${searchFrom} to ${searchTo} (${type.replace('_',' ')})`,
          start_lat: from.lat, start_lng: from.lng,
          end_lat: to.lat, end_lng: to.lng,
          waypoints: [],
          distance_km: Number(((singleCandidate.distance||0)/1000).toFixed(2)),
          estimated_time_min: Math.round((singleCandidate.duration||0)/60),
          safety_score: type === 'safest' ? 92 : type === 'eco_friendly' ? 88 : 85,
          pollution_score: type === 'eco_friendly' ? 25 : 35,
          route_type: type as any,
          geometry: singleCandidate.geometry as any,
          created_at: new Date().toISOString(),
        } as Route);
      }
    }

    return results;
  }, [generateAlternatives, geometryFingerprint, searchFrom, searchTo, selectCandidateForType]);

  // helper to remove demo/gen routes before adding real ones
  const removeDemo = useCallback((arr: Route[]) => arr.filter(r => !(r?.id?.startsWith?.('demo-') || r?.id?.startsWith?.('gen-'))), []);

  // search a given tab type but return multiple candidates and pass array to onShowRoute
  const searchRoute = useCallback(async (type?: string) => {
    if (!searchFrom.trim() || !searchTo.trim()) { alert('Please enter both From and To locations'); return; }
    setSearching(true);
    try {
      const from = fromCoords ?? await geocode(searchFrom.trim());
      const to = toCoords ?? await geocode(searchTo.trim());
      setLastGeocode({ from, to });

      const t = type && type !== 'all' ? type : selectedType !== 'all' ? selectedType : 'balanced';
      const candidates = await computeMultipleRoutesForType(from, to, t, 3); // up to 3 candidates
      setRoutes(prev => [...candidates, ...removeDemo(prev)]);
      try { localStorage.setItem('lastSelectedRoute', JSON.stringify(candidates[0])); } catch {}
      if (onShowRoute) onShowRoute(candidates); // pass array (map will draw multiple)
      setLastGeocode(s => ({ ...(s || {}), routeId: candidates[0]?.id }));
      try { for (const r of candidates) await supabase.from('routes').insert(r as any); } catch (e) { /* non-blocking */ }
    } catch (err) {
      console.error('searchRoute error', err);
      alert('Could not compute route(s). Try different place names or try again.');
    } finally {
      setSearching(false);
    }
  }, [searchFrom, searchTo, fromCoords, toCoords, computeMultipleRoutesForType, removeDemo, onShowRoute, selectedType, geocode]);

  // compute multiple candidates for all types and pass flattened array to onShowRoute
  const searchAllRoutes = useCallback(async () => {
    if (!searchFrom.trim() || !searchTo.trim()) { alert('Please enter both From and To locations'); return; }
    setSearching(true);
    try {
      const from = fromCoords ?? await geocode(searchFrom.trim());
      const to = toCoords ?? await geocode(searchTo.trim());
      setLastGeocode({ from, to });
      const types = ['fastest','shortest','safest','eco_friendly','balanced'] as const;
      const allResults: Route[] = [];
      for (const t of types) {
        try {
          const cands = await computeMultipleRoutesForType(from, to, t, 2); // 2 per type for All
          allResults.push(...cands);
        } catch (e) { console.warn('failed for', t, e); }
      }
      if (allResults.length === 0) throw new Error('no_results');
      setRoutes(prev => [...allResults, ...removeDemo(prev)]);
      if (onShowRoute) onShowRoute(allResults);
      try { localStorage.setItem('lastSelectedRoute', JSON.stringify(allResults[0])); } catch {}
      try { for (const r of allResults) await supabase.from('routes').insert(r as any); } catch {}
    } catch (err) {
      console.error('searchAllRoutes error', err);
      alert('Could not compute one or more routes.');
    } finally {
      setSearching(false);
    }
  }, [searchFrom, searchTo, fromCoords, toCoords, computeMultipleRoutesForType, removeDemo, onShowRoute, geocode]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Smart Navigation</h2>
        <p className="text-gray-600">Generate several route candidates — fastest / shortest / safest / eco / balanced</p>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto] items-center">
        <div className="space-y-2">
          <select
            value={searchFrom}
            onChange={(e) => {
              const v = e.target.value;
              setSearchFrom(v);
              const p = presetPlaces.find(pp => pp.name === v) || null;
              setFromCoords(p ? { lat: p.lat, lng: p.lng } : null);
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white"
          >
            <option value="">Choose From Preset</option>
            {presetPlaces.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
          </select>
          <input
            value={searchFrom}
            onChange={(e) => { setSearchFrom(e.target.value); setFromCoords(null); }}
            placeholder="From (type or choose preset)"
            className="px-4 py-2 border border-gray-300 rounded-lg"
          />
        </div>

        <div className="space-y-2">
          <select
            value={searchTo}
            onChange={(e) => {
              const v = e.target.value;
              setSearchTo(v);
              const p = presetPlaces.find(pp => pp.name === v) || null;
              setToCoords(p ? { lat: p.lat, lng: p.lng } : null);
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white"
          >
            <option value="">Choose To Preset</option>
            {presetPlaces.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
          </select>
          <input
            value={searchTo}
            onChange={(e) => { setSearchTo(e.target.value); setToCoords(null); }}
            placeholder="To (type or choose preset)"
            className="px-4 py-2 border border-gray-300 rounded-lg"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => searchRoute()}
            disabled={searching}
            className={`px-4 py-2 rounded-lg font-medium ${searching ? 'bg-gray-300 text-gray-600' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
          >
            {searching ? 'Searching…' : 'Search Route'}
          </button>

          <button
            onClick={() => searchAllRoutes()}
            disabled={searching}
            className={`px-3 py-2 rounded-lg font-medium ${searching ? 'bg-gray-300 text-gray-600' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
          >
            {searching ? 'Working…' : 'All Routes'}
          </button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap items-center mt-3">
        {['all', 'fastest', 'safest', 'eco_friendly', 'shortest', 'balanced'].map(type => (
          <button
            key={type}
            onClick={async () => {
              setSelectedType(type);
              if (searchFrom.trim() && searchTo.trim()) {
                if (type === 'all') await searchAllRoutes();
                else await searchRoute(type);
              } else {
                if (routes.length === 0) { alert('No routes available. Enter From and To and click Search Route.'); return; }
                if (type === 'all') {
                  if (onShowRoute) onShowRoute(routes);
                } else {
                  const filtered = routes.filter(r => r.route_type === (type === 'all' ? 'fastest' : type));
                  if (onShowRoute) onShowRoute(filtered.length ? filtered : [routes[0]]);
                }
              }
            }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${selectedType === type ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            {type.replace('_', ' ')}
          </button>
        ))}
      </div>

      {lastGeocode && (
        <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded">
          <div className="text-sm text-gray-700 font-medium mb-2">Last resolved locations</div>
          <div className="text-xs text-gray-600">From: {lastGeocode.from ? `${lastGeocode.from.lat.toFixed(5)}, ${lastGeocode.from.lng.toFixed(5)}` : '—'}</div>
          <div className="text-xs text-gray-600">To: {lastGeocode.to ? `${lastGeocode.to.lat.toFixed(5)}, ${lastGeocode.to.lng.toFixed(5)}` : '—'}</div>
          <div className="text-xs text-gray-600">Route id: {lastGeocode.routeId || '—'}</div>
        </div>
      )}

      <div className="grid gap-4">
        {filteredRoutes.map(route => (
          <div key={route.id} className={`border-2 rounded-lg p-5 ${getRouteColor(route.route_type)}`}>
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${getRouteColor(route.route_type)} bg-opacity-50`}>
                {getRouteIcon(route.route_type)}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{route.name}</h3>
                    <span className="text-xs font-medium px-2 py-1 rounded bg-white bg-opacity-50 capitalize">
                      {route.route_type.replace('_', ' ')} Route
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Navigation className="h-6 w-6 text-gray-700" />
                    {onShowRoute && (
                      <button
                        onClick={() => onShowRoute(route)}
                        className="px-3 py-1 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Show on Map
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="bg-white bg-opacity-50 rounded-lg p-3">
                    <div className="flex items-center gap-1 mb-1">
                      <TrendingUp className="h-4 w-4 text-gray-600" />
                      <span className="text-xs text-gray-600">Distance</span>
                    </div>
                    <p className="text-lg font-semibold text-gray-900">{route.distance_km}</p>
                    <p className="text-xs text-gray-500">kilometers</p>
                  </div>

                  <div className="bg-white bg-opacity-50 rounded-lg p-3">
                    <div className="flex items-center gap-1 mb-1">
                      <Clock className="h-4 w-4 text-gray-600" />
                      <span className="text-xs text-gray-600">Time</span>
                    </div>
                    <p className="text-lg font-semibold text-gray-900">{route.estimated_time_min}</p>
                    <p className="text-xs text-gray-500">minutes</p>
                  </div>

                  <div className="bg-white bg-opacity-50 rounded-lg p-3">
                    <div className="flex items-center gap-1 mb-1">
                      <Shield className="h-4 w-4 text-gray-600" />
                      <span className="text-xs text-gray-600">Safety</span>
                    </div>
                    <p className={`text-lg font-semibold ${route.safety_score !== undefined ? (route.safety_score >= 80 ? 'text-green-600' : route.safety_score >= 60 ? 'text-yellow-600' : 'text-red-600') : 'text-gray-700'}`}>
                      {route.safety_score ?? '—'}%
                    </p>
                    <p className="text-xs text-gray-500">safety score</p>
                  </div>

                  <div className="bg-white bg-opacity-50 rounded-lg p-3">
                    <div className="flex items-center gap-1 mb-1">
                      <Leaf className="h-4 w-4 text-gray-600" />
                      <span className="text-xs text-gray-600">Eco Score</span>
                    </div>
                    <p className={`text-lg font-semibold ${route.pollution_score !== undefined ? ((100 - route.pollution_score) >= 80 ? 'text-green-600' : (100 - route.pollution_score) >= 60 ? 'text-yellow-600' : 'text-red-600') : 'text-gray-700'}`}>
                      {route.pollution_score !== undefined ? (100 - route.pollution_score).toFixed(0) : '—'}%
                    </p>
                    <p className="text-xs text-gray-500">low pollution</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-600 pt-3 border-t border-gray-200">
                  <span>From: {route.start_lat.toFixed(4)}, {route.start_lng.toFixed(4)}</span>
                  <span>To: {route.end_lat.toFixed(4)}, {route.end_lng.toFixed(4)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredRoutes.length === 0 && (
        <div className="text-center py-12">
          <Navigation className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No routes found</p>
        </div>
      )}
    </div>
  );
}

