const City = require('../models/City');
const { fetchCurrentWeather, fetchForecast, isCacheValid } = require('../services/weatherService');
const { successResponse, errorResponse } = require('../utils/response');

// ─── GET /api/cities ── Get all cities for logged-in user ───
const getCities = async (req, res) => {
  try {
    const cities = await City.find({ user: req.user._id }).sort({
      isFavorite: -1,
      createdAt: -1,
    });

    return successResponse(res, 200, 'Cities fetched.', { cities });
  } catch (error) {
    return errorResponse(res, 500, 'Cities fetch karne mein error aaya.');
  }
};

// ─── POST /api/cities ── Add a new city ─────────────────────
const addCity = async (req, res) => {
  try {
    const { cityName } = req.body;

    if (!cityName || !cityName.trim()) {
      return errorResponse(res, 400, 'City name required ');
    }
 
    const trimmedName = cityName.trim();

    // Check if city already added by this user
    const existing = await City.findOne({
      user: req.user._id,
      cityName: { $regex: new RegExp(`^${trimmedName}$`, 'i') },
    });

    if (existing) {
      return errorResponse(res, 409, `${trimmedName} already in dashboard `);
    }

    // Validate city exists in weather API before saving
    let weatherData;
    try {
      weatherData = await fetchCurrentWeather(trimmedName);
    } catch (err) {
      if (err.response?.status === 404) {
        return errorResponse(res, 404, `"${trimmedName}" city not found. Please enter correct name.`);
      }
      // If API fails, still allow adding (will show error on dashboard)
      weatherData = null;
    }

    const city = await City.create({
      user: req.user._id,
      cityName: weatherData?.name || trimmedName,
      countryCode: weatherData?.sys?.country || '',
      cachedWeather: weatherData,
      cachedAt: weatherData ? new Date() : null,
    });

    return successResponse(res, 201, `${city.cityName} added in Dashboard`, { city });
  } catch (error) {
    return errorResponse(res, 500, 'error to add city name');
  }
};

// ─── GET /api/cities/:id/weather ── Get weather for a city ──
const getCityWeather = async (req, res) => {
  try {
    const city = await City.findOne({ _id: req.params.id, user: req.user._id });

    if (!city) {
      return errorResponse(res, 404, 'City not found or access denied.');
    }

    // Return cached weather if still valid
    if (
       isCacheValid(city.cachedAt) &&
        city.cachedWeather &&
        city.cachedForecast
      ) 
    {
      return successResponse(res, 200, 'Weather fetched (cached).', {
        weather: city.cachedWeather,
        forecast: city.cachedForecast || null,
        fromCache: true,
      });
    }
 
     // Fetch fresh data
         let weather, forecast;

         const cleanCity = city.cityName.trim();   // ✅ ADD HERE

           try {
             [weather, forecast] = await Promise.all([
              fetchCurrentWeather(cleanCity),
               fetchForecast(cleanCity),
          ]);
           } catch (err) {
              if (err.response?.status === 404) {
              return errorResponse(res, 404, `${city.cityName} not found weather data`);
          }
      // Return stale cache if fresh fetch fails
      if (city.cachedWeather) {
        return successResponse(res, 200, 'Weather fetched (stale cache — API error).', {
          weather: city.cachedWeather,
          forecast: city.cachedForecast || null,
          fromCache: true,
          stale: true,
        });
      }
      return errorResponse(res, 503, 'Weather API   is not available .  try later.');
    }

    // Update cache
    city.cachedWeather = weather;
    city.cachedForecast = forecast;
    city.cachedAt = new Date();
    await city.save();

    return successResponse(res, 200, 'Weather fetched.', {
      weather,
      forecast,
      fromCache: false,
    });
  } catch (error) {
    return errorResponse(res, 500, 'error to featch weather data.');
  }
};

// ─── PATCH /api/cities/:id/favorite ── Toggle favorite ──────
const toggleFavorite = async (req, res) => {
  try {
    const city = await City.findOne({ _id: req.params.id, user: req.user._id });

    if (!city) {
      return errorResponse(res, 404, 'City not found or access denied.');
    }

    city.isFavorite = !city.isFavorite;
    await city.save();

    const msg = city.isFavorite
      ? `${city.cityName} add in favorites list⭐`
      : `${city.cityName}  removed fromfavorites `;

    return successResponse(res, 200, msg, { city });
  } catch (error) {
    return errorResponse(res, 500, 'error to toggle favorite');
  }
};

// ─── DELETE /api/cities/:id ── Remove a city ────────────────
const deleteCity = async (req, res) => {
  try {
    const city = await City.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!city) {
      return errorResponse(res, 404, 'City not found or access denied.');
    }

    return successResponse(res, 200, `${city.cityName} removed from dashboard.`);
  } catch (error) {
    return errorResponse(res, 500, 'error to delete city');
  }
};

module.exports = { getCities, addCity, getCityWeather, toggleFavorite, deleteCity };