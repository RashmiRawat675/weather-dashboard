const axios = require('axios');

const WEATHER_BASE_URL = process.env.WEATHER_BASE_URL || 'https://api.openweathermap.org/data/2.5';
const WEATHER_API_KEY = process.env.WEATHER_API_KEY;

// Cache duration: 10 minutes
const CACHE_DURATION_MS = 10 * 60 * 1000;

const isCacheValid = (cachedAt) => {
  if (!cachedAt) return false;
  return Date.now() - new Date(cachedAt).getTime() < CACHE_DURATION_MS;
};

const fetchCurrentWeather = async (cityName) => {
  try{
  if (!WEATHER_API_KEY) {
    // Return mock data if no API key (for development)
    return getMockWeather(cityName); 
  }

  const response = await axios.get(`${WEATHER_BASE_URL}/weather`, {
    params: {
      q: cityName,
      appid: WEATHER_API_KEY,
      units: 'metric',
    },
    timeout: 5000,
  });

  return response.data;
}catch (error){
        console.log("REAL ERROR:", error.response?.data);
         
     return getMockWeather(cityName);
}
};

const fetchForecast = async (cityName) => {
  try{
  if (!WEATHER_API_KEY) 
    return getMockForecast(cityName);

  const response = await axios.get(`${WEATHER_BASE_URL}/forecast`, {
    params: {
      q: cityName,
      appid: WEATHER_API_KEY,
      units: 'metric',
      cnt: 5,
    },
    timeout: 5000,
  });

  return response.data;
  }
catch (error) {
       console.log("REAL ERROR:", error.response?.data);
         
        return getMockForecast(cityName);
 }
};


// ─── Mock data for development without API key ──────────────
const getMockWeather = (cityName) => ({
  name: cityName,
  sys: { country: 'IN' },
  main: {
    temp: Math.round(20 + Math.random() * 15),
    feels_like: Math.round(18 + Math.random() * 15),
    humidity: Math.round(40 + Math.random() * 40),
    pressure: 1013,
    temp_min: Math.round(15 + Math.random() * 10),
    temp_max: Math.round(30 + Math.random() * 10),
  },
  weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
  wind: { speed: Math.round(Math.random() * 20), deg: 180 },
  visibility: 10000,
  clouds: { all: Math.round(Math.random() * 30) },
  dt: Date.now() / 1000,
  timezone: 19800,
  _isMock: true,
});

const getMockForecast = (cityName) => ({
  city: { name: cityName },
  list: Array.from({ length: 5 }, (_, i) => ({
    dt: Date.now() / 1000 + i * 86400,
    main: {
      temp: Math.round(20 + Math.random() * 10),
      humidity: Math.round(50 + Math.random() * 30),
    },
    weather: [{ main: 'Clouds', description: 'few clouds', icon: '02d' }],
    wind: { speed: Math.round(Math.random() * 15) },
    dt_txt: new Date(Date.now() + i * 86400000).toISOString(),
  })),
  _isMock: true,
});


console.log("WEATHER_API_KEY:", WEATHER_API_KEY);
console.log("WEATHER_API_KEY LENGTH:", WEATHER_API_KEY?.length);

module.exports = { fetchCurrentWeather, fetchForecast, isCacheValid };