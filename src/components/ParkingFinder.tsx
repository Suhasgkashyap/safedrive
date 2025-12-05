import { useState, useEffect } from 'react';
import { MapPin, Clock, DollarSign, QrCode, X } from 'lucide-react';
import { supabase, type ParkingLocation } from '../lib/supabase';
import { useTheme } from '../lib/ThemeContext';

// INSTRUCTIONS: Your QR code path
// The file should be in the 'public' folder as 'payment-qr.png'
// Vite serves files from public folder at the root path
// If image doesn't show, try:
// 1. Restart dev server (Ctrl+C then npm run dev)
// 2. Clear browser cache (Ctrl+Shift+R)
// 3. Check file name is exactly 'payment-qr.png' (case-sensitive)
// 4. Make sure it's a valid PNG/JPG image file
const MY_PAYMENT_QR = '/payment-qr.png';

export default function ParkingFinder() {
  const { isDarkTheme } = useTheme();
  const [parkingLocations, setParkingLocations] = useState<ParkingLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [qrFor, setQrFor] = useState<ParkingLocation | null>(null);
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [qrImageError, setQrImageError] = useState(false);

  useEffect(() => {
    fetchParkingLocations();
    const subscription = supabase
      .channel('parking_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'parking_locations' }, () => {
        fetchParkingLocations();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, timeout: 5000 }
    );
  }, []);



  const fetchParkingLocations = async () => {
    try {
      const { data, error } = await supabase
        .from('parking_locations')
        .select('*')
        .order('available_spots', { ascending: false });

      if (error) throw error;
      setParkingLocations(data || []);
    } catch (error) {
      console.error('Error fetching parking locations:', error);
      // Demo fallback for Karnataka region: Shivamogga and Bhadravati
      setParkingLocations([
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
          name: 'Kote Circle Public Parking',
          address: 'Kote Circle, Shivamogga',
          latitude: 13.9299,
          longitude: 75.5695,
          total_spots: 120,
          available_spots: 60,
          price_per_hour: 15,
          accepts_digital_payment: true,
          last_updated: new Date().toISOString(),
        },
        {
          id: 'demo-3',
          name: 'Durgigudi Parking',
          address: 'Durgigudi, Shivamogga',
          latitude: 13.9355,
          longitude: 75.5710,
          total_spots: 80,
          available_spots: 30,
          price_per_hour: 10,
          accepts_digital_payment: true,
          last_updated: new Date().toISOString(),
        },
        {
          id: 'demo-4',
          name: 'Gandhi Park Parking',
          address: 'Gandhi Park, Shivamogga',
          latitude: 13.9315,
          longitude: 75.5630,
          total_spots: 50,
          available_spots: 25,
          price_per_hour: 10,
          accepts_digital_payment: true,
          last_updated: new Date().toISOString(),
        },
        {
          id: 'demo-5',
          name: 'APMC Yard Parking',
          address: 'APMC Yard, Shivamogga',
          latitude: 13.9500,
          longitude: 75.5700,
          total_spots: 150,
          available_spots: 70,
          price_per_hour: 12,
          accepts_digital_payment: true,
          last_updated: new Date().toISOString(),
        },
        {
          id: 'demo-6',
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
    } finally {
      setLoading(false);
    }
  };

  const inShivamogga = (p: ParkingLocation) => {
    if (userLoc) {
      const dx = (p.latitude - userLoc.lat) * 111;
      const dy = (p.longitude - userLoc.lng) * 111 * Math.cos(userLoc.lat * Math.PI / 180);
      return Math.sqrt(dx*dx + dy*dy) <= 100;
    }
    return p.latitude > 13.7 && p.latitude < 14.2 && p.longitude > 75.3 && p.longitude < 75.9;
  };

  const demoShivamogga: ParkingLocation[] = [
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
      name: 'Kote Circle Public Parking',
      address: 'Kote Circle, Shivamogga',
      latitude: 13.9299,
      longitude: 75.5695,
      total_spots: 120,
      available_spots: 60,
      price_per_hour: 15,
      accepts_digital_payment: true,
      last_updated: new Date().toISOString(),
    },
    {
      id: 'demo-3',
      name: 'Durgigudi Parking',
      address: 'Durgigudi, Shivamogga',
      latitude: 13.9355,
      longitude: 75.5710,
      total_spots: 80,
      available_spots: 30,
      price_per_hour: 10,
      accepts_digital_payment: true,
      last_updated: new Date().toISOString(),
    },
    {
      id: 'demo-4',
      name: 'Gandhi Park Parking',
      address: 'Gandhi Park, Shivamogga',
      latitude: 13.9315,
      longitude: 75.5630,
      total_spots: 50,
      available_spots: 25,
      price_per_hour: 10,
      accepts_digital_payment: true,
      last_updated: new Date().toISOString(),
    },
    {
      id: 'demo-5',
      name: 'APMC Yard Parking',
      address: 'APMC Yard, Shivamogga',
      latitude: 13.9500,
      longitude: 75.5700,
      total_spots: 150,
      available_spots: 70,
      price_per_hour: 12,
      accepts_digital_payment: true,
      last_updated: new Date().toISOString(),
    },
    {
      id: 'demo-6',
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
  ];

  const regional = parkingLocations.filter(inShivamogga);
  const baseLocations = regional.length ? regional : demoShivamogga;

  const filteredLocations = baseLocations.filter(location =>
    location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getAvailabilityColor = (available: number, total: number) => {
    const percentage = (available / total) * 100;
    if (percentage > 50) return 'text-green-600';
    if (percentage > 20) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getAvailabilityBg = (available: number, total: number) => {
    const percentage = (available / total) * 100;
    if (percentage > 50) return 'bg-green-50 border-green-200';
    if (percentage > 20) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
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
          Smart Parking Finder
        </h2>
        <p className={isDarkTheme ? 'text-gray-400' : 'text-gray-600'}>
          Real-time parking availability with digital payment integration
        </p>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="Search parking locations..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={`w-full px-4 py-3 pl-10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
            isDarkTheme 
              ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
              : 'bg-white border-gray-300 text-gray-900'
          }`}
        />
        <MapPin className={`absolute left-3 top-3.5 h-5 w-5 ${isDarkTheme ? 'text-gray-400' : 'text-gray-400'}`} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredLocations.map((location, index) => (
          <div
            key={location.id}
            style={{ animationDelay: `${index * 100}ms` }}
            className={`border-2 rounded-lg p-5 transition-all duration-300 hover:shadow-2xl hover:scale-105 animate-fade-in ${getAvailabilityBg(location.available_spots, location.total_spots)}`}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className={`font-semibold text-lg ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>{location.name}</h3>
                <p className={`text-sm mt-1 ${isDarkTheme ? 'text-gray-400' : 'text-gray-600'}`}>{location.address}</p>
              </div>
              <MapPin className="h-5 w-5 text-blue-500 flex-shrink-0 animate-pulse" />
            </div>

            <div className="space-y-2">
              <div className={`text-3xl font-bold ${getAvailabilityColor(location.available_spots, location.total_spots)}`}>
                {location.available_spots}
                <span className={`text-lg font-normal ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}> / {location.total_spots}</span>
              </div>
              <p className={`text-sm ${isDarkTheme ? 'text-gray-400' : 'text-gray-600'}`}>spots available</p>

              <div className="flex items-center gap-4 pt-3 border-t border-gray-200">
                <div className={`flex items-center gap-1 text-sm ${
                  isDarkTheme ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  <DollarSign className="h-4 w-4" />
                  <span className="font-medium">₹{location.price_per_hour}/hr</span>
                </div>
                {location.accepts_digital_payment && (
                  <button
                    onClick={() => setQrFor(location)}
                    className="flex items-center gap-1 text-sm px-3 py-1.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all transform hover:scale-105 shadow-md"
                  >
                    <QrCode className="h-4 w-4" />
                    <span>Pay Now</span>
                  </button>
                )}
              </div>

              <div className={`flex items-center gap-1 text-xs pt-2 ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>
                <Clock className="h-3 w-3" />
                <span>Updated {new Date(location.last_updated).toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredLocations.length === 0 && (
        <div className="text-center py-12 animate-fade-in">
          <MapPin className={`h-12 w-12 mx-auto mb-3 ${isDarkTheme ? 'text-gray-600' : 'text-gray-400'}`} />
          <p className={isDarkTheme ? 'text-gray-400' : 'text-gray-600'}>No parking locations found</p>
        </div>
      )}

      {qrFor && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
          <div className={`rounded-2xl shadow-2xl w-full max-w-md p-6 transform transition-all animate-slide-down ${
            isDarkTheme ? 'bg-gray-800 border border-gray-700' : 'bg-white'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-xl font-bold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                Scan to Pay
              </h3>
              <button
                onClick={() => setQrFor(null)}
                className={`p-2 rounded-lg transition-colors ${
                  isDarkTheme ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className={`p-4 rounded-lg mb-6 ${
              isDarkTheme ? 'bg-gray-700/50' : 'bg-blue-50'
            }`}>
              <p className={`text-sm font-medium ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                {qrFor.name}
              </p>
              <p className={`text-xs ${isDarkTheme ? 'text-gray-400' : 'text-gray-600'}`}>
                {qrFor.address}
              </p>
              <div className={`mt-2 text-3xl font-bold ${isDarkTheme ? 'text-blue-400' : 'text-blue-600'}`}>
                ₹{qrFor.price_per_hour}/hour
              </div>
            </div>

            <div className={`p-6 rounded-xl border-2 ${
              isDarkTheme ? 'bg-gray-700/30 border-gray-600' : 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200'
            }`}>
              <h4 className={`text-center text-sm font-semibold mb-4 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                Scan with any UPI app
              </h4>
              <div className="flex items-center justify-center bg-white p-4 rounded-xl shadow-lg min-h-[300px]">
                {qrImageError ? (
                  <div className="text-center p-8">
                    <QrCode className="h-16 w-16 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm text-gray-600 mb-2">QR Code not found</p>
                    <p className="text-xs text-gray-500">
                      Please save your QR code as:<br />
                      <code className="bg-gray-100 px-2 py-1 rounded">public/payment-qr.png</code>
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Then restart the dev server
                    </p>
                  </div>
                ) : (
                  <img
                    className="w-full max-w-xs object-contain rounded-lg"
                    alt="Payment QR Code"
                    src={MY_PAYMENT_QR}
                    onError={() => setQrImageError(true)}
                    onLoad={() => setQrImageError(false)}
                  />
                )}
              </div>
              <p className={`text-xs text-center mt-4 ${isDarkTheme ? 'text-gray-400' : 'text-gray-600'}`}>
                Google Pay • PhonePe • Paytm • Any UPI App
              </p>
            </div>

            <div className={`text-xs text-center mt-4 ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>
              Demo mode — No real payment processed
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
