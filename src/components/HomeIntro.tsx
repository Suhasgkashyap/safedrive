import { useTheme } from '../lib/ThemeContext';

export default function HomeIntro() {
  const { isDarkTheme } = useTheme();
  const highlights = [
    {
      title: 'AI + IoT for Safer Roads',
      desc: 'Real-time hazard detection, smart routing, and proactive alerts to keep commuters safe.',
      img: 'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Smart Parking & Payments',
      desc: 'Live availability, digital payments, and guided parking to cut congestion near bus stands and city centers.',
      img: 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Eco & Health Friendly',
      desc: 'Pollution-aware routes that balance time, safety, and air quality for healthier daily commutes.',
      img: 'https://images.unsplash.com/photo-1520466809213-7b9a56adcd45?auto=format&fit=crop&w=900&q=80',
    },
  ];

  return (
    <section className="mb-8">
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 rounded-2xl text-white p-6 sm:p-8 shadow-2xl transform hover:scale-[1.01] transition-all duration-300">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl animate-fade-in">
            <p className="text-sm uppercase tracking-wide text-blue-100">Home</p>
            <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
              AI IoT Safe Drive System 
            </h2>
            <p className="text-blue-100 text-sm sm:text-base">
              Integrated smart navigation, parking, safety alerts, and pollution-aware routing.
              Focused on Karnataka cities like Shivamogga and Bhadravati to improve traffic flow,
              reduce risks, and keep commuters informed in real time.
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              <span className="bg-white/15 px-3 py-1 rounded-full border border-white/20 hover:bg-white/25 transition-all duration-200 transform hover:scale-105">Smart Routing</span>
              <span className="bg-white/15 px-3 py-1 rounded-full border border-white/20 hover:bg-white/25 transition-all duration-200 transform hover:scale-105">Hazard Alerts</span>
              <span className="bg-white/15 px-3 py-1 rounded-full border border-white/20 hover:bg-white/25 transition-all duration-200 transform hover:scale-105">Parking Guidance</span>
              <span className="bg-white/15 px-3 py-1 rounded-full border border-white/20 hover:bg-white/25 transition-all duration-200 transform hover:scale-105">Pollution Insights</span>
            </div>
          </div>
          <div className="flex-shrink-0 w-full lg:w-80 animate-fade-in" style={{ animationDelay: '200ms' }}>
            <div className="overflow-hidden rounded-xl shadow-2xl ring-2 ring-white/20 transform hover:scale-105 transition-transform duration-300">
              <img
                src="https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80"
                alt="Safe Drive overview"
                className="w-full h-52 object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:gap-6 mt-6 md:grid-cols-3">
        {highlights.map((item, index) => (
          <div 
            key={item.title} 
            className={`rounded-xl shadow-lg border overflow-hidden transform hover:scale-105 hover:shadow-2xl transition-all duration-300 animate-fade-in ${
              isDarkTheme 
                ? 'bg-gray-800/50 border-gray-700 backdrop-blur-sm' 
                : 'bg-white border-gray-100'
            }`}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="h-36 overflow-hidden">
              <img src={item.img} alt={item.title} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
            </div>
            <div className="p-4 space-y-2">
              <h3 className={`text-lg font-semibold transition-colors duration-300 ${
                isDarkTheme ? 'text-white' : 'text-gray-900'
              }`}>{item.title}</h3>
              <p className={`text-sm transition-colors duration-300 ${
                isDarkTheme ? 'text-gray-400' : 'text-gray-600'
              }`}>{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

