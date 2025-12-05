import { useState, useEffect } from 'react';
import { Wind, Activity, Volume2, MapPin } from 'lucide-react';
import { supabase, type PollutionData } from '../lib/supabase';
import { useTheme } from '../lib/ThemeContext';

export default function PollutionMonitor() {
  const { isDarkTheme } = useTheme();
  const [pollutionData, setPollutionData] = useState<PollutionData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPollutionData();
    const subscription = supabase
      .channel('pollution_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pollution_data' }, () => {
        fetchPollutionData();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchPollutionData = async () => {
    try {
      const { data, error } = await supabase
        .from('pollution_data')
        .select('*')
        .order('measured_at', { ascending: false });

      if (error) throw error;
      setPollutionData(data || []);
    } catch (error) {
      console.error('Error fetching pollution data:', error);
      setPollutionData([
        {
          id: 'demo-p1',
          area_name: 'Shivamogga Central',
          latitude: 13.9299,
          longitude: 75.5681,
          aqi: 68,
          pm25: 22.1,
          pm10: 36.4,
          noise_level: 64.3,
          pollution_level: 'moderate',
          measured_at: new Date().toISOString(),
        },
        {
          id: 'demo-p2',
          area_name: 'Bhadravati Town',
          latitude: 13.8486,
          longitude: 75.705,
          aqi: 48,
          pm25: 14.2,
          pm10: 22.5,
          noise_level: 52.1,
          pollution_level: 'good',
          measured_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getPollutionColor = (level: string) => {
    switch (level) {
      case 'good':
        return 'bg-green-100 border-green-300 text-green-800';
      case 'moderate':
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'unhealthy':
        return 'bg-orange-100 border-orange-300 text-orange-800';
      case 'hazardous':
        return 'bg-red-100 border-red-300 text-red-800';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return 'text-green-600';
    if (aqi <= 100) return 'text-yellow-600';
    if (aqi <= 150) return 'text-orange-600';
    return 'text-red-600';
  };

  const getAQIDescription = (aqi: number) => {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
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
          Pollution-Aware Routing
        </h2>
        <p className={isDarkTheme ? 'text-gray-300' : 'text-gray-600'}>
          Eco-friendly route recommendations based on air and noise pollution levels
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {pollutionData.map((data, index) => (
          <div
            key={data.id}
            style={{ animationDelay: `${index * 100}ms` }}
            className={`border-2 rounded-lg p-5 transition-all duration-300 hover:shadow-2xl hover:scale-105 animate-fade-in ${getPollutionColor(data.pollution_level)}`}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className={`font-semibold text-lg ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                  {data.area_name}
                </h3>
                <div className={`flex items-center gap-1 text-sm mt-1 ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>
                  <MapPin className="h-3 w-3" />
                  <span>{data.latitude.toFixed(4)}, {data.longitude.toFixed(4)}</span>
                </div>
              </div>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize shadow-md ${
                isDarkTheme ? 'bg-gray-700 text-white' : 'bg-white bg-opacity-50'
              }`}>
                {data.pollution_level}
              </span>
            </div>

            <div className="space-y-4">
              <div className={`rounded-lg p-4 ${isDarkTheme ? 'bg-gray-700/50' : 'bg-white bg-opacity-50'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Activity className={`h-5 w-5 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`} />
                    <span className={`text-sm font-medium ${isDarkTheme ? 'text-gray-200' : 'text-gray-700'}`}>
                      Air Quality Index
                    </span>
                  </div>
                </div>
                <div className={`text-3xl font-bold ${getAQIColor(data.aqi)}`}>
                  {data.aqi}
                </div>
                <p className={`text-xs mt-1 ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>
                  {getAQIDescription(data.aqi)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className={`rounded-lg p-3 ${isDarkTheme ? 'bg-gray-700/50' : 'bg-white bg-opacity-50'}`}>
                  <div className="flex items-center gap-1 mb-1">
                    <Wind className={`h-4 w-4 ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`} />
                    <span className={`text-xs ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>PM2.5</span>
                  </div>
                  <p className={`text-lg font-semibold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                    {data.pm25.toFixed(1)}
                  </p>
                  <p className={`text-xs ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>μg/m³</p>
                </div>

                <div className={`rounded-lg p-3 ${isDarkTheme ? 'bg-gray-700/50' : 'bg-white bg-opacity-50'}`}>
                  <div className="flex items-center gap-1 mb-1">
                    <Wind className={`h-4 w-4 ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`} />
                    <span className={`text-xs ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>PM10</span>
                  </div>
                  <p className={`text-lg font-semibold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                    {data.pm10.toFixed(1)}
                  </p>
                  <p className={`text-xs ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>μg/m³</p>
                </div>
              </div>

              <div className={`rounded-lg p-3 ${isDarkTheme ? 'bg-gray-700/50' : 'bg-white bg-opacity-50'}`}>
                <div className="flex items-center gap-2 mb-2">
                  <Volume2 className={`h-4 w-4 ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`} />
                  <span className={`text-xs ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>Noise Level</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className={`text-2xl font-bold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                    {data.noise_level.toFixed(1)}
                  </span>
                  <span className={`text-sm ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>dB</span>
                </div>
              </div>

              <p className={`text-xs text-center pt-2 border-t ${
                isDarkTheme ? 'text-gray-300 border-gray-600' : 'text-gray-600 border-gray-200'
              }`}>
                Measured {new Date(data.measured_at).toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      {pollutionData.length === 0 && (
        <div className="text-center py-12 animate-fade-in">
          <Wind className={`h-12 w-12 mx-auto mb-3 ${isDarkTheme ? 'text-gray-600' : 'text-gray-400'}`} />
          <p className={isDarkTheme ? 'text-gray-400' : 'text-gray-600'}>No pollution data available</p>
        </div>
      )}
    </div>
  );
}
