 import React, { useState, useEffect } from 'react';
import { cityAPI }                     from '../../Services/api';
import toast                           from 'react-hot-toast';

const WeatherIcon = ({ icon, alt }) =>
  icon ? (
    <img src={`https://openweathermap.org/img/wn/${icon}@2x.png`} alt={alt} className="w-14 h-14 drop-shadow-lg" />
  ) : (
    <span className="text-5xl">🌤️</span>
  );

const StatItem = ({ icon, value, label }) => (
  <div className="flex flex-col items-center gap-0.5 bg-white/4 rounded-xl p-2.5 flex-1">
    <span className="text-base">{icon}</span>
    <span className="text-xs font-semibold text-slate-200">{value}</span>
    <span className="text-[10px] text-slate-500 uppercase tracking-wide">{label}</span>
  </div>
);

const CityCard = ({ city, onToggleFavorite, onDelete }) => {
  const [weather, setWeather]   = useState(city.cachedWeather || null);
  const [loading, setLoading]   = useState(!city.cachedWeather);
  const [error, setError]       = useState(null);
  const [favLoading, setFavLoading] = useState(false);
  const [delLoading, setDelLoading] = useState(false);

  useEffect(() => {
    cityAPI.getWeather(city._id)
      .then(res => setWeather(res.data.weather))
      .catch(() => setError('Weather load nahi hua'))
      .finally(() => setLoading(false));
  }, [city._id]);

  const handleFav = async () => {
    setFavLoading(true);
    await onToggleFavorite(city._id);
    setFavLoading(false);
  };

  const handleDel = async () => {
    if (!window.confirm(`${city.cityName} remove karein?`)) return;
    setDelLoading(true);
    await onDelete(city._id, city.cityName);
  };

  return (
    <div className={`city-card ${city.isFavorite ? 'city-card-favorite' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-white truncate text-base">{city.cityName}</h3>
            {city.countryCode && (
              <span className="shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded bg-white/8 text-slate-400 uppercase">
                {city.countryCode}
              </span>
            )}
            {city.isFavorite && (
              <span className="shrink-0 text-xs badge bg-amber-glow/15 text-amber-glow border border-amber-glow/20">
                ⭐ Fav
              </span>
            )}
          </div>
          {weather && (
            <p className="text-xs text-slate-500 mt-0.5 capitalize">{weather.weather?.[0]?.description}</p>
          )}
        </div>

        <div className="flex items-center gap-1 ml-2 shrink-0">
          <button
            onClick={handleFav}
            disabled={favLoading}
            className={`p-1.5 rounded-lg transition-all ${city.isFavorite ? 'text-amber-glow bg-amber-glow/10 hover:bg-amber-glow/20' : 'text-slate-600 hover:text-amber-glow hover:bg-amber-glow/10'}`}
            title={city.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            {city.isFavorite ? '⭐' : '☆'}
          </button>
          <button
            onClick={handleDel}
            disabled={delLoading}
            className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
            title="Remove city"
          >
            🗑️
          </button>
        </div>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-3">
          <div className="skeleton h-14 w-1/2 rounded-xl" />
          <div className="flex gap-2">
            <div className="skeleton h-16 flex-1 rounded-xl" />
            <div className="skeleton h-16 flex-1 rounded-xl" />
            <div className="skeleton h-16 flex-1 rounded-xl" />
          </div>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex items-center gap-2 text-amber-400/80 bg-amber-400/8 rounded-xl p-3 text-sm border border-amber-400/15">
          <span>⚠️</span> {error}
        </div>
      )}

      {/* Weather data */}
      {weather && !loading && (
        <div>
          {/* Temp row */}
          <div className="flex items-center gap-3 mb-3">
            <WeatherIcon icon={weather.weather?.[0]?.icon} alt={weather.weather?.[0]?.description} />
            <div>
              <div className="text-3xl font-bold text-white leading-none">
                {Math.round(weather.main?.temp)}°C
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Feels like {Math.round(weather.main?.feels_like)}°C
              </div>
              <div className="text-xs text-slate-600">
                H: {Math.round(weather.main?.temp_max)}° · L: {Math.round(weather.main?.temp_min)}°
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-2">
            <StatItem icon="💧" value={`${weather.main?.humidity}%`} label="Humidity" />
            <StatItem icon="💨" value={`${Math.round(weather.wind?.speed)}m/s`} label="Wind" />
            <StatItem icon="👁️" value={`${((weather.visibility || 0) / 1000).toFixed(0)}km`} label="Visibility" />
          </div>

          {weather._isMock && (
            <p className="text-[10px] text-amber-500/60 mt-2 text-center">
              ⚠️ Mock data — WEATHER_API_KEY add karein
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default CityCard;