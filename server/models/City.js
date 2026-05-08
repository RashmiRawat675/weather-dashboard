const mongoose = require('mongoose');

const citySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    cityName: {
      type: String,
      required: [true, 'City name is required'],
      trim: true,
    },
    countryCode: {
      type: String,
      trim: true,
      uppercase: true,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    // Cache last fetched weather to reduce API calls
    cachedWeather: {
      type: Object,
      default: null,
    },

    cachedForecast: {
      type: Object,
      default: null,
    },

    cachedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Compound index: one city per user (case-insensitive handled in controller)
citySchema.index({ user: 1, cityName: 1 }, { unique: true });

module.exports = mongoose.model('City', citySchema);