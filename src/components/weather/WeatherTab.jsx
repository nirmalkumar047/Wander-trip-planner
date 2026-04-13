// src/components/weather/WeatherTab.jsx
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { fetchWeather, fetchForecast } from '../../lib/api';
import { useTripStore } from '../../lib/store';
import { Cloud, Wind, Droplets, Thermometer, Eye, Gauge, Sun, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';

const WEATHER_ICONS = {
  '01d': '☀️', '01n': '🌙', '02d': '⛅', '02n': '☁️',
  '03d': '☁️', '03n': '☁️', '04d': '☁️', '04n': '☁️',
  '09d': '🌧️', '09n': '🌧️', '10d': '🌦️', '10n': '🌧️',
  '11d': '⛈️', '11n': '⛈️', '13d': '❄️', '13n': '❄️',
  '50d': '🌫️', '50n': '🌫️',
};

const isDemo = !import.meta.env.VITE_OPENWEATHER_API_KEY || import.meta.env.VITE_OPENWEATHER_API_KEY === 'your_openweather_api_key';

export default function WeatherTab({ trip }) {
  const { weather, setWeather, forecast, setForecast } = useTripStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadWeather = async () => {
    if (isDemo) return;
    setLoading(true);
    setError('');
    try {
      const [w, f] = await Promise.all([
        fetchWeather(trip.destination),
        fetchForecast(trip.destination),
      ]);
      if (w?.cod === 200) setWeather(w);
      else setError('City not found');
      if (f?.cod === '200') setForecast(f);
    } catch (e) {
      setError('Failed to load weather');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadWeather(); }, [trip.destination]);

  // Group forecast by day
  const dailyForecast = forecast?.list?.reduce((acc, item) => {
    const day = format(new Date(item.dt * 1000), 'EEE, MMM d');
    if (!acc[day]) acc[day] = [];
    acc[day].push(item);
    return acc;
  }, {});

  if (isDemo) {
    return (
      <div className="space-y-6">
        <div className="glass-warm rounded-2xl p-4 border border-sand-500/20 text-sm text-sand-300">
          ⛅ <strong>Demo Mode:</strong> Add <code className="bg-white/10 px-1 rounded">VITE_OPENWEATHER_API_KEY</code> to your <code className="bg-white/10 px-1 rounded">.env.local</code> for live weather in {trip.destination}.
        </div>

        {/* Demo weather card */}
        <div className="glass rounded-3xl p-8 border border-white/5 text-center">
          <div className="text-8xl mb-4">☀️</div>
          <div className="font-display text-6xl font-bold text-white mb-2">28°C</div>
          <div className="text-white/60 text-lg">Sunny skies in {trip.destination}</div>
          <div className="grid grid-cols-3 gap-4 mt-8">
            {[
              { icon: Droplets, label: 'Humidity', value: '65%' },
              { icon: Wind, label: 'Wind', value: '12 km/h' },
              { icon: Eye, label: 'Visibility', value: '10 km' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="glass rounded-xl p-3 text-center">
                <Icon className="w-5 h-5 text-sand-400 mx-auto mb-1" />
                <div className="text-white font-semibold text-sm">{value}</div>
                <div className="text-white/40 text-xs">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Demo forecast */}
        <div className="glass rounded-2xl p-4 border border-white/5">
          <h3 className="text-white font-semibold mb-4">5-Day Forecast (Demo)</h3>
          <div className="grid grid-cols-5 gap-3">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, i) => (
              <div key={day} className="text-center glass rounded-xl p-3 border border-white/5">
                <div className="text-white/50 text-xs mb-1">{day}</div>
                <div className="text-2xl mb-1">{['☀️', '⛅', '🌧️', '☀️', '⛅'][i]}</div>
                <div className="text-white font-semibold text-sm">{[29, 25, 22, 30, 27][i]}°</div>
                <div className="text-white/30 text-xs">{[22, 20, 18, 23, 21][i]}°</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="glass rounded-3xl h-64 shimmer" />
        <div className="glass rounded-2xl h-32 shimmer" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-3">⛅</div>
        <p className="text-white/50 mb-4">{error}</p>
        <button onClick={loadWeather} className="bg-sand-500 hover:bg-sand-600 text-white px-4 py-2 rounded-xl text-sm">
          Retry
        </button>
      </div>
    );
  }

  if (!weather) return null;

  const icon = WEATHER_ICONS[weather.weather[0].icon] || '🌡️';
  const temp = Math.round(weather.main.temp);
  const feelsLike = Math.round(weather.main.feels_like);

  return (
    <div className="space-y-6">
      {/* Main Weather Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass rounded-3xl p-8 border border-white/5 relative overflow-hidden"
      >
        <div className="absolute top-4 right-4">
          <button onClick={loadWeather} className="text-white/30 hover:text-white transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="text-center mb-6">
          <div className="text-7xl mb-2">{icon}</div>
          <div className="font-display text-7xl font-bold text-white">{temp}°C</div>
          <div className="text-white/60 text-lg mt-1 capitalize">{weather.weather[0].description}</div>
          <div className="text-white/40 text-sm">{trip.destination} · Feels like {feelsLike}°C</div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: Droplets, label: 'Humidity', value: `${weather.main.humidity}%`, color: 'text-ocean-400' },
            { icon: Wind, label: 'Wind', value: `${Math.round(weather.wind.speed * 3.6)} km/h`, color: 'text-forest-400' },
            { icon: Eye, label: 'Visibility', value: `${(weather.visibility / 1000).toFixed(1)} km`, color: 'text-dusk-400' },
            { icon: Gauge, label: 'Pressure', value: `${weather.main.pressure} hPa`, color: 'text-sand-400' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="glass rounded-xl p-3 text-center">
              <Icon className={`w-5 h-5 ${color} mx-auto mb-1`} />
              <div className="text-white font-semibold text-sm">{value}</div>
              <div className="text-white/40 text-xs">{label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* 5-Day Forecast */}
      {dailyForecast && (
        <div className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Sun className="w-4 h-4 text-sand-400" /> 5-Day Forecast
          </h3>
          <div className="space-y-3">
            {Object.entries(dailyForecast).slice(0, 5).map(([day, items]) => {
              const maxTemp = Math.round(Math.max(...items.map(i => i.main.temp_max)));
              const minTemp = Math.round(Math.min(...items.map(i => i.main.temp_min)));
              const middleItem = items[Math.floor(items.length / 2)];
              const dayIcon = WEATHER_ICONS[middleItem.weather[0].icon] || '🌡️';
              return (
                <div key={day} className="flex items-center justify-between glass rounded-xl px-4 py-3 border border-white/5">
                  <span className="text-white/60 text-sm w-28">{day}</span>
                  <span className="text-2xl">{dayIcon}</span>
                  <span className="text-white/40 text-sm capitalize flex-1 text-center">{middleItem.weather[0].main}</span>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-white font-semibold">{maxTemp}°</span>
                    <span className="text-white/30">{minTemp}°</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Travel Tip */}
      <div className="glass-warm rounded-2xl p-4 border border-sand-500/20">
        <p className="text-sand-300 text-sm">
          💡 <strong>Packing tip:</strong> {
            temp > 30 ? 'It\'s hot! Pack light, breathable clothing, sunscreen, and a hat.' :
            temp > 20 ? 'Perfect weather! Light layers will keep you comfortable.' :
            temp > 10 ? 'Pack a jacket and some warm layers for the evenings.' :
            'Cold destination! Bring warm coats, thermals, and waterproofs.'
          }
        </p>
      </div>
    </div>
  );
}
