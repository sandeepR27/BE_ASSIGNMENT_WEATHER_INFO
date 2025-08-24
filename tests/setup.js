// Test setup file
process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:'; // Use in-memory database for tests
process.env.OPENWEATHER_API_KEY = 'test_api_key';
process.env.OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';

