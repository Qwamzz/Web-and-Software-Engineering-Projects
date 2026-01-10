
import React, { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';
import { fetchWeatherBySearch } from './services/geminiService';
import { WeatherData } from './types';
import { WeatherIcon } from './components/WeatherIcons';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (city?: string) => {
    const searchTerm = city || query;
    if (!searchTerm) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherBySearch(searchTerm);
      setWeather(data);
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch for a default city or user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          // We can just use lat/long in the query for Gemini Search
          handleSearch(`${latitude}, ${longitude}`);
        },
        () => handleSearch('London') // Fallback
      );
    } else {
      handleSearch('London');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center max-w-7xl mx-auto">
      {/* Header & Search */}
      <header className="w-full mb-8 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-50 py-4 bg-[#0f172a]/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
            <WeatherIcon condition="sunny" className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            SkyCast
          </h1>
        </div>
        
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSearch(); }}
          className="relative w-full md:w-96"
        >
          <input 
            type="text" 
            placeholder="Search city..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full px-5 py-3 rounded-2xl glass outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-500 text-slate-200"
          />
          <button 
            type="submit"
            className="absolute right-2 top-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-xl transition-colors font-medium text-sm"
          >
            {loading ? '...' : 'Search'}
          </button>
        </form>
      </header>

      {error && (
        <div className="w-full max-w-md p-4 mb-8 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-center">
          {error}
        </div>
      )}

      {loading && !weather ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
          <p className="text-slate-400 animate-pulse">Consulting the sky...</p>
        </div>
      ) : weather ? (
        <main className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          
          {/* Main Current Weather Card */}
          <div className="lg:col-span-8 space-y-6">
            <div className="glass rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden">
              {/* Background gradient hint based on condition */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[100px] -z-10 rounded-full"></div>
              
              <div className="flex flex-col md:flex-row justify-between gap-8">
                <div>
                  <h2 className="text-4xl md:text-5xl font-bold mb-2">{weather.city}</h2>
                  <p className="text-slate-400 text-lg font-medium">{weather.country}</p>
                  <div className="mt-8">
                    <span className="text-8xl md:text-9xl font-light tracking-tighter">
                      {Math.round(weather.current.temp)}°
                    </span>
                    <div className="flex items-center gap-3 mt-4 text-xl text-slate-300">
                      <WeatherIcon condition={weather.current.condition} className="w-8 h-8 text-blue-400" />
                      <span className="capitalize">{weather.current.condition}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 md:flex md:flex-col md:justify-end md:text-right">
                  <div className="p-4 bg-white/5 rounded-2xl">
                    <p className="text-slate-500 text-sm uppercase tracking-wider mb-1">High/Low</p>
                    <p className="text-lg font-semibold">{Math.round(weather.current.high)}° / {Math.round(weather.current.low)}°</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl">
                    <p className="text-slate-500 text-sm uppercase tracking-wider mb-1">Feels Like</p>
                    <p className="text-lg font-semibold">{Math.round(weather.current.feelsLike)}°</p>
                  </div>
                </div>
              </div>

              {/* Stats Bar */}
              <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 pt-8 border-t border-white/5">
                <StatItem label="Humidity" value={`${weather.current.humidity}%`} />
                <StatItem label="Wind" value={`${weather.current.windSpeed} km/h`} />
                <StatItem label="Visibility" value={`${weather.current.visibility} km`} />
                <StatItem label="UV Index" value={weather.current.uvIndex} />
              </div>
            </div>

            {/* Temperature Chart */}
            <div className="glass rounded-[2.5rem] p-8">
              <h3 className="text-xl font-bold mb-8 text-slate-300">Temperature Trend</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weather.forecast}>
                    <defs>
                      <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="day" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#64748b', fontSize: 12 }} 
                      dy={10}
                    />
                    <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', fontSize: '12px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="temp" 
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorTemp)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Sidebar: Forecast & AI Analysis */}
          <div className="lg:col-span-4 space-y-6">
            {/* AI Advisor Card */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-8 shadow-xl shadow-blue-900/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-lg">✨</span>
                </div>
                <h3 className="text-xl font-bold text-white">SkyCast Insight</h3>
              </div>
              <p className="text-blue-50 leading-relaxed italic">
                "{weather.aiAnalysis}"
              </p>
            </div>

            {/* 7-Day Forecast */}
            <div className="glass rounded-[2.5rem] p-8">
              <h3 className="text-xl font-bold mb-6 text-slate-300">7-Day Forecast</h3>
              <div className="space-y-4">
                {weather.forecast.map((day, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 hover:bg-white/5 rounded-2xl transition-colors">
                    <span className="text-slate-400 w-12 font-medium">{day.day}</span>
                    <div className="flex items-center gap-2 flex-1 justify-center">
                      <WeatherIcon condition={day.condition} className="w-5 h-5 text-blue-400" />
                      <span className="text-sm text-slate-400 hidden sm:inline capitalize">{day.condition}</span>
                    </div>
                    <div className="flex gap-3 font-semibold w-16 justify-end">
                      <span className="text-slate-100">{Math.round(day.temp)}°</span>
                      <span className="text-slate-500">{Math.round(day.low)}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Grounding Sources */}
            {weather.sources && weather.sources.length > 0 && (
              <div className="glass rounded-[2.5rem] p-8">
                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Data Sources</h4>
                <div className="flex flex-wrap gap-2">
                  {weather.sources.map((source, i) => (
                    <a 
                      key={i} 
                      href={source.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs bg-white/5 hover:bg-white/10 text-blue-400 px-3 py-1.5 rounded-full transition-colors border border-white/5"
                    >
                      {source.title.length > 25 ? source.title.substring(0, 25) + '...' : source.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      ) : (
        <div className="text-slate-500 mt-20 text-center">
          <p className="text-xl font-light">Search for a city to see the magic of AI weather forecasting.</p>
        </div>
      )}

      <footer className="mt-auto py-12 text-center text-slate-600 text-sm">
        <p>© {new Date().getFullYear()} SkyCast Meteorologic.</p>
      </footer>
    </div>
  );
};

const StatItem: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
  <div>
    <p className="text-slate-500 text-xs uppercase tracking-widest mb-1 font-medium">{label}</p>
    <p className="text-xl font-bold text-slate-200">{value}</p>
  </div>
);

export default App;
