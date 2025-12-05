import { useEffect, useRef, useState } from 'react';
import { supabase, type ParkingLocation, type Route } from '../lib/supabase';

type Props = { selectedRoute?: Route; selectedRoutes?: Route[] };

export default function MapView({ selectedRoute, selectedRoutes }: Props) {
  const mapEl = useRef<HTMLDivElement | null>(null);
  const [map, setMap] = useState<any>(null);
  const layersRef = useRef<any>(null);
  const [parking, setParking] = useState<ParkingLocation[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [activeType, setActiveType] = useState<string>('fastest');

  useEffect(() => {
    if (!mapEl.current || map) return;
    const loadLeaflet = async () => {
      if (!(window as any).L) {
        // Try ESM CDN first
        try {
          const mod = await import(/* @vite-ignore */ 'https://esm.sh/leaflet@1.9.4?bundle');
          (window as any).L = (mod as any).default || mod;
        } catch {
          // Fallback to classic UMD script + css
          const head = document.head;
          if (!document.querySelector('link[href*="leaflet.css"]')) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
            head.appendChild(link);
          }
          if (!document.querySelector('script[src*="leaflet.js"]')) {
            await new Promise<void>((resolve, reject) => {
              const script = document.createElement('script');
              script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
              script.onload = () => resolve();
              script.onerror = () => reject(new Error('leaflet-load-failed'));
              head.appendChild(script);
            });
          }
        }
      }
      const L = (window as any).L;
      if (!L) return;
      const m = L.map(mapEl.current!).setView([13.9299, 75.5681], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(m);
      layersRef.current = L.layerGroup().addTo(m);
      setMap(m);
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            setUserLoc({ lat: latitude, lng: longitude });
            m.setView([latitude, longitude], 13);
            const userMarker = L.circleMarker([latitude, longitude], {
              radius: 6,
              color: '#2563eb',
              fillColor: '#2563eb',
              fillOpacity: 0.9,
            }).addTo(layersRef.current);
            userMarker.bindTooltip('You', { permanent: true, direction: 'top', offset: [0, -8] });
          },
          () => {},
          { enableHighAccuracy: true, timeout: 5000 }
        );
      }
    };
    loadLeaflet();
  }, [map]);

  useEffect(() => {
    const fetchParking = async () => {
      try {
        const { data, error } = await supabase
          .from('parking_locations')
          .select('*')
          .order('available_spots', { ascending: false });
        if (error) throw error;
        setParking((data || []).filter(p => p.latitude > 13.6 && p.latitude < 14.3 && p.longitude > 75.0 && p.longitude < 75.8));
      } catch {
        setParking([
          {
            id: 'demo-1',
            name: 'Shivamogga Bus Stand Parking',
            address: 'Shivamogga, Karnataka',
            latitude: 13.9293,
            longitude: 75.5690,
            total_spots: 200,
            available_spots: 120,
            price_per_hour: 20,
            accepts_digital_payment: true,
            last_updated: new Date().toISOString(),
          },
          {
            id: 'demo-2',
            name: 'Bhadravati Town Parking',
            address: 'Bhadravati, Karnataka',
            latitude: 13.8486,
            longitude: 75.7050,
            total_spots: 300,
            available_spots: 90,
            price_per_hour: 15,
            accepts_digital_payment: true,
            last_updated: new Date().toISOString(),
          },
        ]);
      }
    };
    const fetchRoutes = async () => {
      try {
        const { data, error } = await supabase
          .from('routes')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10);
        if (error) throw error;
        const fetched = data || [];
        let lastSelected: Route | null = null;
        try { const ls = localStorage.getItem('lastSelectedRoute'); lastSelected = ls ? JSON.parse(ls) : null; } catch {}
        const chosen = selectedRoute || lastSelected || null;
        setRoutes(chosen ? [chosen, ...fetched.filter((r: Route) => r.id !== chosen.id)] : fetched);
      } catch {
        const fallback = [
          {
            id: 'demo-r1',
            name: 'Shivamogga to Bhadravati (Fastest)',
            start_lat: 13.9299,
            start_lng: 75.5681,
            end_lat: 13.8480,
            end_lng: 75.7050,
            distance_km: 20.0,
            estimated_time_min: 35,
            safety_score: 85,
            pollution_score: 40,
            route_type: 'fastest',
            created_at: new Date().toISOString(),
          },
          {
            id: 'demo-r2',
            name: 'Shivamogga to Bhadravati (Safest)',
            start_lat: 13.9299,
            start_lng: 75.5681,
            end_lat: 13.8480,
            end_lng: 75.7050,
            distance_km: 22.0,
            estimated_time_min: 40,
            safety_score: 92,
            pollution_score: 35,
            route_type: 'safest',
            created_at: new Date().toISOString(),
          },
          {
            id: 'demo-r3',
            name: 'Shivamogga to Bhadravati (Eco-friendly)',
            start_lat: 13.9299,
            start_lng: 75.5681,
            end_lat: 13.8480,
            end_lng: 75.7050,
            distance_km: 21.5,
            estimated_time_min: 38,
            safety_score: 88,
            pollution_score: 25,
            route_type: 'eco_friendly',
            created_at: new Date().toISOString(),
          },
        ];
        let lastSelected: Route | null = null;
        try { const ls = localStorage.getItem('lastSelectedRoute'); lastSelected = ls ? JSON.parse(ls) : null; } catch {}
        const chosen = selectedRoute || lastSelected || null;
        setRoutes(chosen ? [chosen, ...fallback.filter((r: Route) => r.id !== chosen.id)] : fallback);
      }
    };
    fetchParking();
    fetchRoutes();
  }, [selectedRoute]);

  useEffect(() => {
    if (!map || !layersRef.current) return;
    layersRef.current.clearLayers();
    const boundsPoints: any[] = [];

    parking.forEach((p) => {
      const marker = L.marker([p.latitude, p.longitude]);
      marker.bindPopup(
        `<div>
          <div class="font-semibold">${p.name}</div>
          <div class="text-sm">${p.address}</div>
          <div class="text-sm">${p.available_spots} / ${p.total_spots} spots</div>
          <div class="text-sm">$${p.price_per_hour}/hr</div>
        </div>`
      );
      marker.addTo(layersRef.current);
      boundsPoints.push([p.latitude, p.longitude]);
    });

    const colorFor = (t: string) => {
      // fixed color per route type
      switch (t) {
        case 'fastest':
          return '#2563eb'; // blue
        case 'safest':
          return '#ef4444'; // red
        case 'eco_friendly':
          return '#10b981'; // green
        case 'shortest':
          return '#ec4899'; // pink
        case 'balanced':
          return '#8b5cf6'; // purple
        default:
          return '#6b7280';
      }
    };
    let lastSelected: Route | null = null;
    try { const ls = localStorage.getItem('lastSelectedRoute'); lastSelected = ls ? JSON.parse(ls) : null; } catch {}

    const drawRoute = async (r: Route) => {
      // Use precomputed geometry if available to avoid duplicate OSRM calls
      let points: [number, number][] = [];
      try {
        if ((r as any).geometry && (r as any).geometry.coordinates && (r as any).geometry.coordinates.length) {
          const coords = (r as any).geometry.coordinates;
          points = coords.map(([lng, lat]: [number, number]) => [lat, lng]);
        } else {
          const base = `https://router.project-osrm.org/route/v1/driving/${r.start_lng},${r.start_lat};${r.end_lng},${r.end_lat}`;
          let url1 = `${base}?overview=full&geometries=geojson&alternatives=true`;
          if (r.route_type === 'safest') url1 += '&exclude=motorway';

          try {
            const res = await fetch(url1);
            const json = await res.json();
            const arr = json.routes || [];
            let chosen = arr[0];
            if (r.route_type === 'eco_friendly') {
              chosen = arr.sort((a: any, b: any) => (a.distance || 0) - (b.distance || 0))[0] || chosen;
            } else {
              chosen = arr.sort((a: any, b: any) => (a.duration || 0) - (b.duration || 0))[0] || chosen;
            }
            const coords = chosen?.geometry?.coordinates || [];
            if (coords.length) {
              points = coords.map(([lng, lat]: [number, number]) => [lat, lng]);
            }
          } catch {}

          if (!points.length) {
            try {
              const url2 = `https://routing.openstreetmap.de/routed-car/route/v1/driving/${r.start_lng},${r.start_lat};${r.end_lng},${r.end_lat}?overview=full&geometries=geojson&alternatives=true`;
              const res2 = await fetch(url2);
              const json2 = await res2.json();
              const arr2 = json2.routes || [];
              let chosen2 = arr2[0];
              if (r.route_type === 'eco_friendly') {
                chosen2 = arr2.sort((a: any, b: any) => (a.distance || 0) - (b.distance || 0))[0] || chosen2;
              } else {
                chosen2 = arr2.sort((a: any, b: any) => (a.duration || 0) - (b.duration || 0))[0] || chosen2;
              }
              const coords2 = chosen2?.geometry?.coordinates || [];
              if (coords2.length) {
                points = coords2.map(([lng, lat]: [number, number]) => [lat, lng]);
              }
            } catch {}
          }

          if (!points.length) {
            points = [
              [r.start_lat, r.start_lng],
              [r.end_lat, r.end_lng],
            ];
          }
        }
      } catch (e) {
        // drawing fallback to simple straight line
        points = [
          [r.start_lat, r.start_lng],
          [r.end_lat, r.end_lng],
        ];
      }

      const isHighlighted = (selectedRoute && r.id === selectedRoute.id) || (lastSelected && r.id === lastSelected.id);
      const lineColor = colorFor(r.route_type);
      const isActive = r.route_type === activeType;
      const lineWeight = isHighlighted ? 8 : isActive ? 6 : 4;
      const lineOpacity = isHighlighted ? 1 : isActive ? 0.95 : 0.9;
      L.polyline(points, { color: lineColor, weight: lineWeight, opacity: lineOpacity }).addTo(layersRef.current);

      // Add start and end markers with same color theme
      L.circleMarker([r.start_lat, r.start_lng], {
        radius: 6,
        color: lineColor,
        fillColor: lineColor,
        fillOpacity: 0.9,
        weight: 2
      }).bindTooltip('Start', { permanent: false, direction: 'top' }).addTo(layersRef.current);

      L.circleMarker([r.end_lat, r.end_lng], {
        radius: 6,
        color: lineColor,
        fillColor: lineColor,
        fillOpacity: 0.9,
        weight: 2
      }).bindTooltip('End', { permanent: false, direction: 'top' }).addTo(layersRef.current);
      
      points.forEach((p) => boundsPoints.push(p));
    };

    // Choose which routes to draw: prefer selectedRoutes prop, then selectedRoute prop, else all fetched routes
    const toDraw = selectedRoutes && selectedRoutes.length ? selectedRoutes : (selectedRoute ? [selectedRoute] : routes);

    Promise.all(toDraw.map((r) => drawRoute(r))).then(() => {
      if (boundsPoints.length) {
        const b = L.latLngBounds(boundsPoints);
        map.fitBounds(b, { padding: [40, 40] });
      }
    });
  }, [map, parking, routes, selectedRoute, selectedRoutes, activeType]);

  // keep activeType in sync with externally selected route batch
  useEffect(() => {
    if (selectedRoutes && selectedRoutes.length) {
      setActiveType(selectedRoutes[0].route_type);
    } else if (selectedRoute) {
      setActiveType(selectedRoute.route_type);
    }
  }, [selectedRoutes, selectedRoute]);

  const recenterToUserOrShivamogga = () => {
    if (!map) return;
    const target = userLoc ? [userLoc.lat, userLoc.lng] : [13.9299, 75.5681];
    map.setView(target as any, 13);
  };

  return (
    <div className="relative">
      <div ref={mapEl} className="w-full h-[600px] rounded-lg overflow-hidden border" />
      <div className="absolute top-4 left-4 bg-white/90 rounded-lg shadow p-2">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveType('fastest')}
            className={`px-3 py-1 rounded text-sm font-medium ${activeType==='fastest'?'bg-blue-600 text-white':'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >Fastest Route</button>
          <button
            onClick={() => setActiveType('safest')}
            className={`px-3 py-1 rounded text-sm font-medium ${activeType==='safest'?'bg-green-600 text-white':'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >Safest Route</button>
          <button
            onClick={() => setActiveType('eco_friendly')}
            className={`px-3 py-1 rounded text-sm font-medium ${activeType==='eco_friendly'?'bg-orange-500 text-white':'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >Eco-friendly Route</button>
        </div>
      </div>
      <div className="absolute top-4 right-4 bg-white/90 rounded-lg shadow p-3">
        <button
          onClick={() => { if (!map) return; const target = userLoc ? [userLoc.lat, userLoc.lng] : [13.9299, 75.5681]; map.setView(target as any, 13); }}
          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
        >Use My Location</button>
      </div>
    </div>
  );
}