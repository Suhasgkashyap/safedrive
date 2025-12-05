import { useState, useEffect } from 'react';
import { Car, MapPin, AlertTriangle, Wind, Navigation, Menu, X, Home, Moon, Sun } from 'lucide-react';
import ParkingFinder from './ParkingFinder';
import HazardAlerts from './HazardAlerts';
import PollutionMonitor from './PollutionMonitor';
import SmartNavigation from './SmartNavigation';
import MapView from './MapView';
import HomeIntro from './HomeIntro';
import { type Route } from '../lib/supabase';
import { ThemeContext } from '../lib/ThemeContext';

type TabType = 'home' | 'parking' | 'hazards' | 'pollution' | 'map' | 'navigation';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('parking');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedRoutes, setSelectedRoutes] = useState<Route[] | undefined>(undefined);
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkTheme(true);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDarkTheme;
    setIsDarkTheme(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  const tabs = [
    { id: 'home' as TabType, label: 'Home', icon: Home },
    { id: 'parking' as TabType, label: 'Smart Parking', icon: MapPin },
    { id: 'hazards' as TabType, label: 'Hazard Alerts', icon: AlertTriangle },
    { id: 'pollution' as TabType, label: 'Pollution Monitor', icon: Wind },
    { id: 'navigation' as TabType, label: 'Smart Navigation', icon: Navigation },
    { id: 'map' as TabType, label: 'Map', icon: MapPin },
  ];

  return (
    <ThemeContext.Provider value={{ isDarkTheme }}>
      <div className={`min-h-screen transition-colors duration-500 ${
        isDarkTheme 
          ? 'dark-theme bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' 
          : 'bg-gradient-to-br from-gray-50 to-gray-100'
      }`}>
      <header className={`shadow-lg border-b sticky top-0 z-50 backdrop-blur-md transition-all duration-500 ${
        isDarkTheme 
          ? 'bg-gray-900/95 border-gray-700' 
          : 'bg-white/95 border-gray-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 animate-fade-in">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-lg shadow-lg transform hover:scale-110 transition-transform duration-300">
                <Car className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className={`text-xl font-bold transition-colors duration-300 ${
                  isDarkTheme ? 'text-white' : 'text-gray-900'
                }`}>Safe Drive</h1>
                <p className={`text-xs transition-colors duration-300 ${
                  isDarkTheme ? 'text-gray-400' : 'text-gray-600'
                }`}>AI & IoT Smart Transportation</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-lg transition-all duration-300 transform hover:scale-110 hover:rotate-12 ${
                  isDarkTheme 
                    ? 'bg-gray-800 hover:bg-gray-700 text-yellow-400' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
                aria-label="Toggle theme"
              >
                {isDarkTheme ? (
                  <Sun className="h-5 w-5 animate-spin-slow" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`lg:hidden p-2 rounded-lg transition-all duration-300 ${
                  isDarkTheme 
                    ? 'hover:bg-gray-800 text-gray-300' 
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                {mobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>

              <nav className="hidden lg:flex items-center gap-2">
                {tabs.map((tab, index) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      style={{ animationDelay: `${index * 50}ms` }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 animate-slide-down ${
                        activeTab === tab.id
                          ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/50'
                          : isDarkTheme
                          ? 'text-gray-300 hover:bg-gray-800'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="hidden xl:inline">{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav className={`lg:hidden py-4 border-t animate-slide-down ${
              isDarkTheme ? 'border-gray-700' : 'border-gray-200'
            }`}>
              <div className="flex flex-col gap-2">
                {tabs.map((tab, index) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMobileMenuOpen(false);
                      }}
                      style={{ animationDelay: `${index * 50}ms` }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 animate-fade-in ${
                        activeTab === tab.id
                          ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/50'
                          : isDarkTheme
                          ? 'text-gray-300 hover:bg-gray-800'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'home' ? (
          <div className="animate-fade-in">
            <HomeIntro />
          </div>
        ) : (
          <div className={`rounded-xl shadow-2xl p-6 lg:p-8 transition-all duration-500 animate-fade-in transform hover:shadow-3xl ${
            isDarkTheme 
              ? 'bg-gray-800/50 backdrop-blur-sm border border-gray-700 hover:border-gray-600' 
              : 'bg-white hover:shadow-blue-100'
          }`}>
            <div className={isDarkTheme ? 'dark-theme' : ''}>
              {activeTab === 'parking' && <ParkingFinder />}
              {activeTab === 'hazards' && <HazardAlerts />}
              {activeTab === 'pollution' && <PollutionMonitor />}
              {activeTab === 'navigation' && (
                <SmartNavigation onShowRoute={(routeOrRoutes) => { 
                  const arr = Array.isArray(routeOrRoutes) ? routeOrRoutes : [routeOrRoutes];
                  setSelectedRoutes(arr); 
                  setActiveTab('map');
                }} />
              )}
              {activeTab === 'map' && <MapView selectedRoutes={selectedRoutes} />}
            </div>
          </div>
        )}
      </main>

      <footer className={`border-t mt-12 transition-all duration-500 ${
        isDarkTheme 
          ? 'bg-gray-900/50 border-gray-700' 
          : 'bg-white border-gray-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="animate-fade-in">
              <h3 className={`font-semibold mb-3 transition-colors duration-300 ${
                isDarkTheme ? 'text-white' : 'text-gray-900'
              }`}>About Safe Drive</h3>
              <p className={`text-sm transition-colors duration-300 ${
                isDarkTheme ? 'text-gray-400' : 'text-gray-600'
              }`}>
                An integrated AI & IoT platform providing safer, smarter, and more eco-friendly transportation
                solutions for urban commuting.
              </p>
            </div>
            <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
              <h3 className={`font-semibold mb-3 transition-colors duration-300 ${
                isDarkTheme ? 'text-white' : 'text-gray-900'
              }`}>Features</h3>
              <ul className={`text-sm space-y-2 transition-colors duration-300 ${
                isDarkTheme ? 'text-gray-400' : 'text-gray-600'
              }`}>
                <li className="hover:text-blue-500 transition-colors duration-200">Real-time parking slot availability</li>
                <li className="hover:text-blue-500 transition-colors duration-200">Easy booking with UPI / QR code payments</li>
                <li className="hover:text-blue-500 transition-colors duration-200">Alerts for accident-prone and hazardous zones</li>
                <li className="hover:text-blue-500 transition-colors duration-200">Early detection of potholes, blocks, and construction</li>
                <li className="hover:text-blue-500 transition-colors duration-200">Route suggestions based on pollution levels</li>
                <li className="hover:text-blue-500 transition-colors duration-200">Choose between Fastest Route and Eco-Friendly Route</li>
                <li className="hover:text-blue-500 transition-colors duration-200">Integrated parking, safety, and pollution data in navigation</li>
                <li className="hover:text-blue-500 transition-colors duration-200">Improved commuter convenience and reduced travel risks</li>
              </ul>
            </div>
            <div className="animate-fade-in" style={{ animationDelay: '200ms' }}>
              <h3 className={`font-semibold mb-3 transition-colors duration-300 ${
                isDarkTheme ? 'text-white' : 'text-gray-900'
              }`}>Benefits</h3>
              <ul className={`text-sm space-y-2 transition-colors duration-300 ${
                isDarkTheme ? 'text-gray-400' : 'text-gray-600'
              }`}>
                <li className="hover:text-blue-500 transition-colors duration-200">Improved Traffic Flow</li>
                <li className="hover:text-blue-500 transition-colors duration-200">Enhanced Road Safety</li>
                <li className="hover:text-blue-500 transition-colors duration-200">Reduced Pollution Exposure</li>
                <li className="hover:text-blue-500 transition-colors duration-200">Convenient Parking Management</li>
              </ul>
            </div>
          </div>
          <div className={`mt-8 pt-8 border-t text-center text-sm transition-colors duration-300 ${
            isDarkTheme 
              ? 'border-gray-700 text-gray-400' 
              : 'border-gray-200 text-gray-600'
          }`}>
            Safe Drive - AI & IoT Enabled Smart Transportation System
          </div>
        </div>
      </footer>
      </div>
    </ThemeContext.Provider>
  );
}
