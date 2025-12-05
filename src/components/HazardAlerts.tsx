import { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Construction, Zap, Circle, MapPin, Navigation } from 'lucide-react';
import { supabase, type Hazard } from '../lib/supabase';
import { useTheme } from '../lib/ThemeContext';

// Declare Leaflet types
declare global {
  interface Window {
    L: any;
  }
}

const L = typeof window !== 'undefined' ? window.L : null;

export default function HazardAlerts() {
  const { isDarkTheme } = useTheme();
  const [hazards, setHazards] = useState<Hazard[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [showMap, setShowMap] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string>('');
  const [routeCoords, setRouteCoords] = useState<{ from: any; to: any } | null>(null);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);

  useEffect(() => {
    fetchHazards();
    const subscription = supabase
      .channel('hazard_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hazards' }, () => {
        fetchHazards();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Get user's live location
  useEffect(() => {
    if ('geolocation' in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(newLocation);
          setLocationError('');

          // Update user marker on map if map is shown
          if (mapInstanceRef.current && L) {
            if (userMarkerRef.current) {
              userMarkerRef.current.setLatLng([newLocation.lat, newLocation.lng]);
            } else {
              const userIcon = L.divIcon({
                className: 'user-location-marker',
                html: `<div style="
                  background-color: #3b82f6;
                  width: 16px;
                  height: 16px;
                  border-radius: 50%;
                  border: 3px solid white;
                  box-shadow: 0 0 10px rgba(59, 130, 246, 0.8);
                  animation: pulse 2s infinite;
                "></div>`,
                iconSize: [16, 16],
                iconAnchor: [8, 8],
              });

              userMarkerRef.current = L.marker([newLocation.lat, newLocation.lng], { icon: userIcon })
                .addTo(mapInstanceRef.current)
                .bindPopup('<strong>Your Location</strong>');
            }
          }
        },
        (error) => {
          setLocationError('Unable to get your location. Please enable location services.');
          console.error('Geolocation error:', error);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 10000,
          timeout: 5000,
        }
      );

      return () => {
        navigator.geolocation.clearWatch(watchId);
      };
    } else {
      setLocationError('Geolocation is not supported by your browser.');
    }
  }, [showMap]);

  const fetchHazards = async () => {
    try {
      const { data, error } = await supabase
        .from('hazards')
        .select('*')
        .eq('active', true)
        .order('severity', { ascending: false });

      if (error) throw error;
      setHazards(data || []);
    } catch (error) {
      console.error('Error fetching hazards:', error);
      // Karnataka-focused fallback demo data with road names
      setHazards([
        {
          id: 'demo-h1',
          type: 'accident',
          severity: 'high',
          latitude: 12.9716,
          longitude: 77.5946,
          description: 'Major accident on Outer Ring Road near Marathahalli, Bangalore. Heavy traffic.',
          location: 'Outer Ring Road, Marathahalli',
          verified: true,
          active: true,
          reported_at: new Date().toISOString(),
        } as Hazard & { location: string },
        {
          id: 'demo-h2',
          type: 'construction',
          severity: 'medium',
          latitude: 12.2958,
          longitude: 76.6394,
          description: 'Road widening work in progress on Mysore Ring Road. Expect delays.',
          location: 'Mysore Ring Road',
          verified: true,
          active: true,
          reported_at: new Date().toISOString(),
        } as Hazard & { location: string },
        {
          id: 'demo-h3',
          type: 'pothole',
          severity: 'medium',
          latitude: 13.9299,
          longitude: 75.5681,
          description: 'Multiple potholes reported near Shivamogga Bus Stand. Drive carefully.',
          location: 'NH-206, Shivamogga',
          verified: false,
          active: true,
          reported_at: new Date().toISOString(),
        } as Hazard & { location: string },
        {
          id: 'demo-h4',
          type: 'roadblock',
          severity: 'high',
          latitude: 15.3647,
          longitude: 75.1240,
          description: 'Road blocked due to landslide on Hubli-Dharwad Highway. Use alternate route.',
          location: 'NH-218, Hubli-Dharwad',
          verified: true,
          active: true,
          reported_at: new Date().toISOString(),
        } as Hazard & { location: string },
        {
          id: 'demo-h5',
          type: 'construction',
          severity: 'low',
          latitude: 14.4426,
          longitude: 75.9981,
          description: 'Bridge construction work at Davangere bypass. One lane closed.',
          location: 'NH-48, Davangere Bypass',
          verified: false,
          active: true,
          reported_at: new Date().toISOString(),
        } as Hazard & { location: string },
        {
          id: 'demo-h6',
          type: 'accident',
          severity: 'medium',
          latitude: 13.3409,
          longitude: 74.7421,
          description: 'Vehicle breakdown on NH-66 near Mangalore. Right lane blocked.',
          location: 'NH-66, Mangalore',
          verified: false,
          active: true,
          reported_at: new Date().toISOString(),
        } as Hazard & { location: string },
        {
          id: 'demo-h7',
          type: 'pothole',
          severity: 'low',
          latitude: 16.2160,
          longitude: 77.3566,
          description: 'Potholes on Raichur-Bellary Road. Drive with caution.',
          location: 'SH-23, Raichur-Bellary Road',
          verified: false,
          active: true,
          reported_at: new Date().toISOString(),
        } as Hazard & { location: string },
        {
          id: 'demo-h8',
          type: 'construction',
          severity: 'high',
          latitude: 12.9141,
          longitude: 74.8560,
          description: 'Major flyover construction at Udupi. Severe traffic expected during peak hours.',
          location: 'NH-66, Udupi Flyover',
          verified: true,
          active: true,
          reported_at: new Date().toISOString(),
        } as Hazard & { location: string },
        {
          id: 'demo-h9',
          type: 'accident',
          severity: 'low',
          latitude: 13.8486,
          longitude: 75.7050,
          description: 'Minor accident near Bhadravati town center. Traffic moving slowly.',
          location: 'Bhadravati Main Road',
          verified: false,
          active: true,
          reported_at: new Date().toISOString(),
        } as Hazard & { location: string },
        {
          id: 'demo-h10',
          type: 'pothole',
          severity: 'medium',
          latitude: 14.8500,
          longitude: 74.1300,
          description: 'Deep potholes on Karwar coastal road. Exercise caution.',
          location: 'NH-66, Karwar Coastal Road',
          verified: true,
          active: true,
          reported_at: new Date().toISOString(),
        } as Hazard & { location: string },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredHazards = filter === 'all'
    ? hazards
    : hazards.filter(h => h.type === filter);

  const getHazardIcon = (type: string) => {
    switch (type) {
      case 'accident':
        return <Zap className="h-5 w-5" />;
      case 'construction':
        return <Construction className="h-5 w-5" />;
      default:
        return <AlertTriangle className="h-5 w-5" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 border-red-300 text-red-800';
      case 'high':
        return 'bg-orange-100 border-orange-300 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'low':
        return 'bg-blue-100 border-blue-300 text-blue-800';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getSeverityDot = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'text-red-600';
      case 'high':
        return 'text-orange-600';
      case 'medium':
        return 'text-yellow-600';
      case 'low':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  const getMarkerColor = (type: string) => {
    switch (type) {
      case 'accident':
        return '#ef4444'; // red
      case 'construction':
        return '#f59e0b'; // orange
      case 'pothole':
        return '#3b82f6'; // blue
      case 'roadblock':
        return '#8b5cf6'; // purple
      default:
        return '#6b7280'; // gray
    }
  };

  // Geocode location
  const geocodeLocation = async (location: string) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}, Karnataka, India&limit=1`
      );
      const data = await response.json();
      if (data && data.length > 0) {
        return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      }
      return null;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  // Calculate distance between two points
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Find hazards near the route
  const findHazardsNearRoute = (from: any, to: any, hazards: Hazard[]) => {
    return hazards.filter(hazard => {
      const distToFrom = calculateDistance(from.lat, from.lng, hazard.latitude, hazard.longitude);
      const distToTo = calculateDistance(to.lat, to.lng, hazard.latitude, hazard.longitude);
      const routeDistance = calculateDistance(from.lat, from.lng, to.lat, to.lng);
      return (distToFrom + distToTo) <= (routeDistance + 30);
    });
  };

  const initializeMap = () => {
    if (!mapRef.current || mapInstanceRef.current || !L) return;

    const center: [number, number] = [14.5, 75.5];
    const map = L.map(mapRef.current).setView(center, 7);

    L.tileLayer(
      isDarkTheme
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }
    ).addTo(map);

    mapInstanceRef.current = map;

    // If we have route coordinates, draw the route with hazards
    if (routeCoords && routeCoords.from && routeCoords.to) {
      const from = routeCoords.from;
      const to = routeCoords.to;
      
      // Find hazards near this route
      const nearbyHazards = findHazardsNearRoute(from, to, filteredHazards);
      
      // Sort hazards by distance from start
      const sortedHazards = nearbyHazards.sort((a, b) => {
        const distA = calculateDistance(from.lat, from.lng, a.latitude, a.longitude);
        const distB = calculateDistance(from.lat, from.lng, b.latitude, b.longitude);
        return distA - distB;
      });

      // Create route points: start -> hazards -> end
      const routePoints: [number, number][] = [
        [from.lat, from.lng],
        ...sortedHazards.map(h => [h.latitude, h.longitude] as [number, number]),
        [to.lat, to.lng]
      ];

      // Draw color-coded route segments
      for (let i = 0; i < routePoints.length - 1; i++) {
        let segmentColor = '#10b981'; // green (safe)
        
        if (i > 0 && i <= sortedHazards.length) {
          const hazard = sortedHazards[i - 1];
          if (hazard.severity === 'critical' || hazard.severity === 'high') {
            segmentColor = '#ef4444'; // red
          } else if (hazard.severity === 'medium') {
            segmentColor = '#f59e0b'; // orange
          } else if (hazard.severity === 'low') {
            segmentColor = '#3b82f6'; // blue
          }
        }
        
        L.polyline([routePoints[i], routePoints[i + 1]], {
          color: segmentColor,
          weight: 6,
          opacity: 0.8,
        }).addTo(map);
      }

      // Add start marker
      const startIcon = L.divIcon({
        className: 'start-marker',
        html: `<div style="
          background-color: #10b981;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 18px;
        ">A</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      L.marker([from.lat, from.lng], { icon: startIcon })
        .addTo(map)
        .bindPopup(`<strong>Start:</strong> ${fromLocation}`);

      // Add end marker
      const endIcon = L.divIcon({
        className: 'end-marker',
        html: `<div style="
          background-color: #ef4444;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 18px;
        ">B</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      L.marker([to.lat, to.lng], { icon: endIcon })
        .addTo(map)
        .bindPopup(`<strong>Destination:</strong> ${toLocation}`);

      // Add hazard markers with road name labels
      sortedHazards.forEach((hazard: any) => {
        const icon = L.divIcon({
          className: 'custom-marker',
          html: `<div style="
            background-color: ${getMarkerColor(hazard.type)};
            width: 28px;
            height: 28px;
            border-radius: 50%;
            border: 3px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          "></div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const marker = L.marker([hazard.latitude, hazard.longitude], { icon }).addTo(map);

        // Add permanent label with hazard type and road name
        const roadName = hazard.location || 'Unknown Road';
        const labelIcon = L.divIcon({
          className: 'hazard-label',
          html: `<div style="
            background-color: ${getMarkerColor(hazard.type)};
            color: white;
            padding: 6px 12px;
            border-radius: 8px;
            font-size: 11px;
            font-weight: bold;
            white-space: nowrap;
            box-shadow: 0 3px 8px rgba(0,0,0,0.5);
            border: 2px solid white;
            letter-spacing: 0.5px;
          ">
            <div style="text-transform: uppercase; font-size: 10px; margin-bottom: 2px;">${hazard.type}</div>
            <div style="font-size: 9px; opacity: 0.95;">${roadName}</div>
          </div>`,
          iconSize: [120, 40],
          iconAnchor: [60, -20],
        });

        L.marker([hazard.latitude, hazard.longitude], { icon: labelIcon }).addTo(map);

        marker.bindPopup(`
          <div style="padding: 8px; max-width: 220px;">
            <h3 style="font-weight: bold; margin-bottom: 4px; text-transform: capitalize;">${hazard.type}</h3>
            <p style="font-size: 12px; color: #666; margin-bottom: 4px; font-weight: 600;">📍 ${roadName}</p>
            <p style="font-size: 12px; color: #666; margin-bottom: 4px;">Severity: ${hazard.severity}</p>
            <p style="font-size: 14px; margin-bottom: 4px;">${hazard.description}</p>
            ${hazard.verified ? '<span style="background: #10b981; color: white; padding: 2px 6px; border-radius: 4px; font-size: 11px;">Verified</span>' : ''}
          </div>
        `);
      });

      // Fit map to show entire route
      const bounds = L.latLngBounds(routePoints);
      map.fitBounds(bounds, { padding: [60, 60] });
    } else {
      // Show all hazards if no route
      filteredHazards.forEach((hazard) => {
        const icon = L.divIcon({
          className: 'custom-marker',
          html: `<div style="
            background-color: ${getMarkerColor(hazard.type)};
            width: 24px;
            height: 24px;
            border-radius: 50%;
            border: 3px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          "></div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        L.marker([hazard.latitude, hazard.longitude], { icon }).addTo(map);
      });

      if (filteredHazards.length > 0) {
        const bounds = L.latLngBounds(filteredHazards.map(h => [h.latitude, h.longitude]));
        map.fitBounds(bounds, { padding: [60, 60], maxZoom: 7 });
      }
    }
  };

  useEffect(() => {
    if (showMap && L) {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      setTimeout(() => initializeMap(), 100);
    }
  }, [showMap, filteredHazards, routeCoords, isDarkTheme]);

  const handleShowRoute = async () => {
    if (fromLocation && toLocation) {
      setIsLoadingRoute(true);
      
      const fromCoords = await geocodeLocation(fromLocation);
      const toCoords = await geocodeLocation(toLocation);
      
      if (fromCoords && toCoords) {
        setRouteCoords({ from: fromCoords, to: toCoords });
        setShowMap(true);
        mapInstanceRef.current = null;
        userMarkerRef.current = null;
      } else {
        alert('Could not find locations. Please try: Bangalore, Mysore, Shivamogga, Mangalore, etc.');
      }
      
      setIsLoadingRoute(false);
    }
  };

  const centerOnUserLocation = () => {
    if (userLocation && mapInstanceRef.current) {
      mapInstanceRef.current.setView([userLocation.lat, userLocation.lng], 12);
    }
  };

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
        <h2 className={`text-2xl font-bold mb-2 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
          Road Safety & Hazard Alerts
        </h2>
        <p className={isDarkTheme ? 'text-gray-300' : 'text-gray-600'}>
          Real-time detection of accident-prone zones, potholes, and roadblocks
        </p>
      </div>

      {/* Location Status */}
      {userLocation && (
        <div className={`p-4 rounded-lg border-2 flex items-center justify-between ${isDarkTheme ? 'bg-green-900/20 border-green-700' : 'bg-green-50 border-green-300'}`}>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className={`text-sm font-medium ${isDarkTheme ? 'text-green-300' : 'text-green-700'}`}>
              Live location tracking active
            </span>
          </div>
          {showMap && (
            <button
              onClick={centerOnUserLocation}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${isDarkTheme ? 'bg-green-700 text-white hover:bg-green-600' : 'bg-green-600 text-white hover:bg-green-700'}`}
            >
              Center on Me
            </button>
          )}
        </div>
      )}

      {locationError && (
        <div className={`p-4 rounded-lg border-2 ${isDarkTheme ? 'bg-yellow-900/20 border-yellow-700' : 'bg-yellow-50 border-yellow-300'}`}>
          <span className={`text-sm ${isDarkTheme ? 'text-yellow-300' : 'text-yellow-700'}`}>
            {locationError}
          </span>
        </div>
      )}

      {/* Route Input Section */}
      <div className={`p-6 rounded-lg border-2 ${isDarkTheme ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <h3 className={`text-lg font-semibold mb-4 flex items-center gap-2 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
          <Navigation className="h-5 w-5" />
          View Hazards on Route
        </h3>
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
              <MapPin className="h-4 w-4 inline mr-1" />
              From Location
            </label>
            <input
              type="text"
              value={fromLocation}
              onChange={(e) => setFromLocation(e.target.value)}
              placeholder="Enter starting point (e.g., Bangalore, Mysore, Mangalore)"
              className={`w-full px-4 py-2 rounded-lg border-2 transition-all ${
                isDarkTheme
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
            />
          </div>
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
              <MapPin className="h-4 w-4 inline mr-1" />
              To Location
            </label>
            <input
              type="text"
              value={toLocation}
              onChange={(e) => setToLocation(e.target.value)}
              placeholder="Enter destination (e.g., Hubli, Shivamogga, Udupi)"
              className={`w-full px-4 py-2 rounded-lg border-2 transition-all ${
                isDarkTheme
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
            />
          </div>
        </div>
        <button
          onClick={handleShowRoute}
          disabled={!fromLocation || !toLocation || isLoadingRoute}
          className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-[1.02] ${
            fromLocation && toLocation && !isLoadingRoute
              ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
              : isDarkTheme
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {isLoadingRoute ? 'Loading Route...' : 'Show Hazards on Route'}
        </button>
      </div>

      {/* Map Display */}
      {showMap && (
        <div className={`rounded-lg overflow-hidden border-2 shadow-xl ${isDarkTheme ? 'border-gray-700' : 'border-gray-200'}`}>
          <div 
            ref={mapRef} 
            className="w-full h-[500px]"
            style={{ minHeight: '500px' }}
          />
          <div className={`p-4 ${isDarkTheme ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <div className="flex items-center gap-4 flex-wrap">
              <span className={`text-sm font-medium ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                Legend:
              </span>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className={`text-sm ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>Accident</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <span className={`text-sm ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>Construction</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className={`text-sm ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>Pothole</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <span className={`text-sm ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>Roadblock</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {['all', 'accident', 'pothole', 'roadblock', 'construction'].map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 capitalize ${
              filter === type
                ? 'bg-blue-600 text-white shadow-lg'
                : isDarkTheme
                ? 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="grid gap-4">
        {filteredHazards.map((hazard, index) => (
          <div
            key={hazard.id}
            style={{ animationDelay: `${index * 100}ms` }}
            className={`border-2 rounded-lg p-5 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] animate-fade-in ${getSeverityColor(hazard.severity)}`}
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${getSeverityColor(hazard.severity)} bg-opacity-50`}>
                {getHazardIcon(hazard.type)}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h3 className={`font-semibold text-lg capitalize ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                    {hazard.type}
                  </h3>
                  <div className="flex items-center gap-1">
                    <Circle className={`h-2 w-2 fill-current ${getSeverityDot(hazard.severity)}`} />
                    <span className={`text-sm font-medium capitalize ${isDarkTheme ? 'text-gray-200' : 'text-gray-700'}`}>
                      {hazard.severity}
                    </span>
                  </div>
                  {hazard.verified && (
                    <span className="text-xs bg-green-600 text-white px-2 py-1 rounded shadow-md">Verified</span>
                  )}
                </div>

                <p className={`text-sm mb-3 ${isDarkTheme ? 'text-gray-200' : 'text-gray-700'}`}>
                  {hazard.description}
                </p>

                <div className="flex items-center justify-between text-xs flex-wrap gap-2">
                  <span className={isDarkTheme ? 'text-gray-300' : 'text-gray-600'}>
                    Reported {new Date(hazard.reported_at).toLocaleDateString()} at{' '}
                    {new Date(hazard.reported_at).toLocaleTimeString()}
                  </span>
                  <span className={isDarkTheme ? 'text-gray-300' : 'text-gray-600'}>
                    Location: {hazard.latitude.toFixed(4)}, {hazard.longitude.toFixed(4)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredHazards.length === 0 && (
        <div className="text-center py-12 animate-fade-in">
          <AlertTriangle className={`h-12 w-12 mx-auto mb-3 ${isDarkTheme ? 'text-gray-600' : 'text-gray-400'}`} />
          <p className={isDarkTheme ? 'text-gray-400' : 'text-gray-600'}>No active hazards found</p>
        </div>
      )}
    </div>
  );
}
