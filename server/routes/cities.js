const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getCities,
  addCity,
  getCityWeather,
  toggleFavorite,
  deleteCity,
} = require('../controllers/cityController');

// All city routes are protected
router.use(protect);

router.get('/', getCities);
router.post('/', addCity);
router.get('/:id/weather', getCityWeather);
router.patch('/:id/favorite', toggleFavorite);
router.delete('/:id', deleteCity);

module.exports = router;