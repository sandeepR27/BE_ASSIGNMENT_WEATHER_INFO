const { getWeatherByPincode: getWeather, validatePincode, validateDate, fetchCoords } = require('../services/weatherService');

async function getWeatherByPincode(req, res) {
  try {
    const { pincode, date } = req.query;

    // check required params
    if (!pincode || !date) {
      return res.status(400).json({
        success: false,
        error: 'Both pincode and date parameters are required',
        example: {
          pincode: '411014',
          date: '2020-10-15'
        }
      });
    }

    // validate pincode
    if (!validatePincode(pincode)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid pincode format. Must be 6 digits',
        example: '411014'
      });
    }

    // validate date
    if (!validateDate(date)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid date format or date is in future/too old. Use YYYY-MM-DD format within last 5 years',
        example: '2020-10-15'
      });
    }

    // get weather data
    const result = await getWeather(pincode, date);

    return res.status(200).json({
      success: true,
      data: result.data,
      source: result.source,
      message: `Weather data retrieved successfully for pincode ${pincode} on ${date}`
    });

  } catch (err) {
    console.error('Controller error:', err.message);
    
    // handle specific errors
    if (err.message.includes('Could not get coordinates') || err.message.includes('not found in geocoding services')) {
      return res.status(404).json({
        success: false,
        error: err.message,
        suggestion: 'Try using a major city pincode like 110001 (Delhi), 400001 (Mumbai), or 560001 (Bangalore)'
      });
    }

    if (err.message.includes('Could not fetch weather data')) {
      return res.status(503).json({
        success: false,
        error: 'Weather service is temporarily unavailable. Please try again later.'
      });
    }

    if (err.message.includes('No weather data available')) {
      return res.status(404).json({
        success: false,
        error: 'No weather data available for the specified date. Please try a different date.'
      });
    }

    // generic error
    return res.status(500).json({
      success: false,
      error: 'Internal server error. Please try again later.'
    });
  }
}

async function healthCheck(req, res) {
  try {
    return res.status(200).json({
      success: true,
      message: 'Weather API is running',
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: 'Health check failed'
    });
  }
}

async function getApiInfo(req, res) {
  try {
    return res.status(200).json({
      success: true,
      data: {
        name: 'Weather Information API',
        version: '1.0.0',
        description: 'REST API for weather information by pincode and date',
        endpoints: {
          'GET /api/weather': {
            description: 'Get weather information for a pincode on a specific date',
            parameters: {
              pincode: {
                type: 'string',
                required: true,
                description: '6-digit pincode (e.g., 411014)'
              },
              date: {
                type: 'string',
                required: true,
                description: 'Date in YYYY-MM-DD format (e.g., 2020-10-15)'
              }
            },
            example: '/api/weather?pincode=411014&date=2020-10-15'
          },
          'GET /api/coords': {
            description: 'Test coordinates lookup for a pincode',
            parameters: {
              pincode: {
                type: 'string',
                required: true,
                description: '6-digit pincode (e.g., 641022)'
              }
            },
            example: '/api/coords?pincode=641022'
          },
          'GET /health': {
            description: 'Health check endpoint'
          },
          'GET /api/info': {
            description: 'API information and documentation'
          }
        },
        features: [
          'Weather data caching for optimized API calls',
          'Pincode to coordinates conversion',
          'Historical weather data retrieval',
          'Input validation and error handling'
        ]
      }
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: 'Failed to get API information'
    });
  }
}

async function testCoords(req, res) {
  try {
    const { pincode } = req.query;

    if (!pincode) {
      return res.status(400).json({
        success: false,
        error: 'Pincode parameter is required'
      });
    }

    if (!validatePincode(pincode)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid pincode format. Must be 6 digits'
      });
    }

    const coords = await fetchCoords(pincode);
    
    return res.status(200).json({
      success: true,
      data: {
        pincode: pincode,
        latitude: coords.lat,
        longitude: coords.lon
      },
      message: `Coordinates found for pincode ${pincode}`
    });

  } catch (err) {
    return res.status(404).json({
      success: false,
      error: err.message
    });
  }
}

module.exports = {
  getWeatherByPincode,
  healthCheck,
  getApiInfo,
  testCoords
};
