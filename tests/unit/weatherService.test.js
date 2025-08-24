const { getWeatherByPincode, fetchCoords, fetchWeather, formatResponse, validatePincode, validateDate } = require('../../src/services/weatherService');
const database = require('../../src/config/database');

// Mock axios
jest.mock('axios');
const axios = require('axios');

describe('WeatherService', () => {
  beforeEach(async () => {
    await database.initialize();
  });

  afterEach(async () => {
    await database.close();
    jest.clearAllMocks();
  });

  describe('validatePincode', () => {
    test('should return true for valid 6-digit pincode', () => {
      expect(validatePincode('411014')).toBe(true);
      expect(validatePincode('123456')).toBe(true);
    });

    test('should return false for invalid pincode formats', () => {
      expect(validatePincode('41101')).toBe(false); // 5 digits
      expect(validatePincode('4110145')).toBe(false); // 7 digits
      expect(validatePincode('41101a')).toBe(false); // contains letter
      expect(validatePincode('')).toBe(false); // empty
      expect(validatePincode(null)).toBe(false); // null
      expect(validatePincode(undefined)).toBe(false); // undefined
    });
  });

  describe('validateDate', () => {
    test('should return true for valid date format', () => {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const validDate = yesterday.toISOString().split('T')[0];
      
      expect(validateDate(validDate)).toBe(true);
    });

    test('should return false for future dates', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const futureDate = tomorrow.toISOString().split('T')[0];
      
      expect(validateDate(futureDate)).toBe(false);
    });

    test('should return false for invalid date formats', () => {
      expect(validateDate('2020/10/15')).toBe(false);
      expect(validateDate('15-10-2020')).toBe(false);
      expect(validateDate('2020-10')).toBe(false);
      expect(validateDate('invalid')).toBe(false);
    });

    test('should return false for dates too old (more than 5 years)', () => {
      const sixYearsAgo = new Date();
      sixYearsAgo.setFullYear(sixYearsAgo.getFullYear() - 6);
      const oldDate = sixYearsAgo.toISOString().split('T')[0];
      
      expect(validateDate(oldDate)).toBe(false);
    });
  });

  describe('fetchCoords', () => {
    test('should return coordinates from OpenWeather API', async () => {
      const mockResponse = {
        data: {
          lat: 18.5204,
          lon: 73.8567
        }
      };
      axios.get.mockResolvedValue(mockResponse);

      const result = await fetchCoords('411014');
      
      expect(result).toEqual({
        lat: 18.5204,
        lon: 73.8567
      });
      expect(axios.get).toHaveBeenCalledWith(
        'http://api.openweathermap.org/geo/1.0/zip?zip=411014&appid=test_api_key'
      );
    });

    test('should throw error when no coordinates found', async () => {
      const mockResponse = {
        data: {}
      };
      axios.get.mockResolvedValue(mockResponse);

      await expect(fetchCoords('999999'))
        .rejects.toThrow('No coordinates found for the pincode');
    });

    test('should throw error when API call fails', async () => {
      axios.get.mockRejectedValue(new Error('API Error'));

      await expect(fetchCoords('411014'))
        .rejects.toThrow('Could not get coordinates for this pincode');
    });
  });

  describe('fetchWeather', () => {
    test('should return weather data from OpenWeather API', async () => {
      const mockResponse = {
        data: {
          data: [{
            temp: 25.5,
            humidity: 65,
            pressure: 1013,
            weather: [{ description: 'scattered clouds' }],
            wind_speed: 3.2
          }]
        }
      };
      axios.get.mockResolvedValue(mockResponse);

      const result = await fetchWeather(18.5204, 73.8567, '2020-10-15');
      
      expect(result).toEqual({
        temperature: 25.5,
        humidity: 65,
        pressure: 1013,
        description: 'scattered clouds',
        wind_speed: 3.2
      });
    });

    test('should throw error when no weather data available', async () => {
      const mockResponse = {
        data: {
          data: []
        }
      };
      axios.get.mockResolvedValue(mockResponse);

      await expect(fetchWeather(18.5204, 73.8567, '2020-10-15'))
        .rejects.toThrow('No weather data available for the specified date');
    });

    test('should throw error when API call fails', async () => {
      axios.get.mockRejectedValue(new Error('API Error'));

      await expect(fetchWeather(18.5204, 73.8567, '2020-10-15'))
        .rejects.toThrow('Could not fetch weather data');
    });
  });

  describe('formatResponse', () => {
    test('should format weather data correctly', () => {
      const weatherData = {
        pincode: '411014',
        date: '2020-10-15',
        temperature: 25.5,
        humidity: 65,
        pressure: 1013,
        description: 'scattered clouds',
        wind_speed: 3.2,
        latitude: 18.5204,
        longitude: 73.8567,
        created_at: '2024-01-15T10:30:00.000Z'
      };

      const result = formatResponse(weatherData);

      expect(result).toEqual({
        pincode: '411014',
        date: '2020-10-15',
        weather: {
          temperature: 25.5,
          humidity: 65,
          pressure: 1013,
          description: 'scattered clouds',
          wind_speed: 3.2
        },
        coordinates: {
          latitude: 18.5204,
          longitude: 73.8567
        },
        timestamp: '2024-01-15T10:30:00.000Z'
      });
    });
  });
});
