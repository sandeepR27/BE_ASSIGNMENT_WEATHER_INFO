const request = require('supertest');
const app = require('../../src/app');
const database = require('../../src/config/database');

// Mock weather service
jest.mock('../../src/services/weatherService');
const weatherService = require('../../src/services/weatherService');

describe('WeatherController Integration Tests', () => {
  beforeEach(async () => {
    await database.initialize();
  });

  afterEach(async () => {
    await database.close();
    jest.clearAllMocks();
  });

  describe('GET /api/weather', () => {
    test('should return weather data for valid pincode and date', async () => {
      const mockWeatherData = {
        source: 'api',
        data: {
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
        }
      };

      weatherService.validatePincode.mockReturnValue(true);
      weatherService.validateDate.mockReturnValue(true);
      weatherService.getWeatherByPincode.mockResolvedValue(mockWeatherData);

      const response = await request(app)
        .get('/api/weather')
        .query({ pincode: '411014', date: '2020-10-15' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockWeatherData.data);
      expect(response.body.source).toBe('api');
      expect(weatherService.getWeatherByPincode).toHaveBeenCalledWith('411014', '2020-10-15');
    });

    test('should return 400 when pincode is missing', async () => {
      const response = await request(app)
        .get('/api/weather')
        .query({ date: '2020-10-15' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Both pincode and date parameters are required');
    });

    test('should return 400 when date is missing', async () => {
      const response = await request(app)
        .get('/api/weather')
        .query({ pincode: '411014' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Both pincode and date parameters are required');
    });

    test('should return 400 for invalid pincode format', async () => {
      weatherService.validatePincode.mockReturnValue(false);

      const response = await request(app)
        .get('/api/weather')
        .query({ pincode: '41101', date: '2020-10-15' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid pincode format');
    });

    test('should return 400 for invalid date format', async () => {
      weatherService.validatePincode.mockReturnValue(true);
      weatherService.validateDate.mockReturnValue(false);

      const response = await request(app)
        .get('/api/weather')
        .query({ pincode: '411014', date: '2020/10/15' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid date format');
    });

    test('should return 404 when pincode not found', async () => {
      weatherService.validatePincode.mockReturnValue(true);
      weatherService.validateDate.mockReturnValue(true);
      weatherService.getWeatherByPincode.mockRejectedValue(new Error('Could not get coordinates'));

      const response = await request(app)
        .get('/api/weather')
        .query({ pincode: '999999', date: '2020-10-15' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Pincode not found or invalid');
    });

    test('should return 503 when weather service is unavailable', async () => {
      weatherService.validatePincode.mockReturnValue(true);
      weatherService.validateDate.mockReturnValue(true);
      weatherService.getWeatherByPincode.mockRejectedValue(new Error('Could not fetch weather data'));

      const response = await request(app)
        .get('/api/weather')
        .query({ pincode: '411014', date: '2020-10-15' });

      expect(response.status).toBe(503);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Weather service is temporarily unavailable');
    });
  });

  describe('GET /health', () => {
    test('should return health check status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Weather API is running');
      expect(response.body.version).toBe('1.0.0');
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('GET /api/info', () => {
    test('should return API information', async () => {
      const response = await request(app).get('/api/info');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Weather Information API');
      expect(response.body.data.version).toBe('1.0.0');
      expect(response.body.data.endpoints).toBeDefined();
    });
  });

  describe('GET /', () => {
    test('should return root endpoint information', async () => {
      const response = await request(app).get('/');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Weather Information API');
      expect(response.body.version).toBe('1.0.0');
      expect(response.body.documentation).toBe('/api-docs');
    });
  });

  describe('404 handler', () => {
    test('should return 404 for non-existent endpoints', async () => {
      const response = await request(app).get('/non-existent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Endpoint not found');
      expect(response.body.availableEndpoints).toBeDefined();
    });
  });
});
