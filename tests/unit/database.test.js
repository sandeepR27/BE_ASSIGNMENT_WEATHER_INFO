const database = require('../../src/config/database');

describe('Database', () => {
  beforeEach(async () => {
    await database.initialize();
  });

  afterEach(async () => {
    await database.close();
  });

  describe('savePincodeCoordinates', () => {
    test('should save pincode coordinates successfully', async () => {
      const pincode = '411014';
      const latitude = 18.5204;
      const longitude = 73.8567;

      const result = await database.savePincodeCoordinates(pincode, latitude, longitude);
      
      expect(result).toBeDefined();
      expect(typeof result).toBe('number');
    });

    test('should update existing pincode coordinates', async () => {
      const pincode = '411014';
      const latitude1 = 18.5204;
      const longitude1 = 73.8567;
      const latitude2 = 18.5205;
      const longitude2 = 73.8568;

      await database.savePincodeCoordinates(pincode, latitude1, longitude1);
      const result = await database.savePincodeCoordinates(pincode, latitude2, longitude2);
      
      expect(result).toBeDefined();
    });
  });

  describe('getPincodeCoordinates', () => {
    test('should return coordinates for existing pincode', async () => {
      const pincode = '411014';
      const latitude = 18.5204;
      const longitude = 73.8567;

      await database.savePincodeCoordinates(pincode, latitude, longitude);
      const result = await database.getPincodeCoordinates(pincode);
      
      expect(result).toEqual({
        latitude: latitude,
        longitude: longitude
      });
    });

    test('should return null for non-existing pincode', async () => {
      const result = await database.getPincodeCoordinates('999999');
      
      expect(result).toBeNull();
    });
  });

  describe('saveWeatherData', () => {
    test('should save weather data successfully', async () => {
      const pincode = '411014';
      const date = '2020-10-15';
      const weatherData = {
        temperature: 25.5,
        humidity: 65,
        pressure: 1013,
        description: 'scattered clouds',
        wind_speed: 3.2
      };

      const result = await database.saveWeatherData(pincode, date, weatherData);
      
      expect(result).toBeDefined();
      expect(typeof result).toBe('number');
    });

    test('should update existing weather data for same pincode and date', async () => {
      const pincode = '411014';
      const date = '2020-10-15';
      const weatherData1 = {
        temperature: 25.5,
        humidity: 65,
        pressure: 1013,
        description: 'scattered clouds',
        wind_speed: 3.2
      };
      const weatherData2 = {
        temperature: 26.0,
        humidity: 70,
        pressure: 1012,
        description: 'clear sky',
        wind_speed: 2.5
      };

      await database.saveWeatherData(pincode, date, weatherData1);
      const result = await database.saveWeatherData(pincode, date, weatherData2);
      
      expect(result).toBeDefined();
    });
  });

  describe('getWeatherData', () => {
    test('should return weather data for existing pincode and date', async () => {
      const pincode = '411014';
      const date = '2020-10-15';
      const weatherData = {
        temperature: 25.5,
        humidity: 65,
        pressure: 1013,
        description: 'scattered clouds',
        wind_speed: 3.2
      };

      await database.saveWeatherData(pincode, date, weatherData);
      const result = await database.getWeatherData(pincode, date);
      
      expect(result).toBeDefined();
      expect(result.pincode).toBe(pincode);
      expect(result.date).toBe(date);
      expect(result.temperature).toBe(weatherData.temperature);
      expect(result.humidity).toBe(weatherData.humidity);
      expect(result.pressure).toBe(weatherData.pressure);
      expect(result.description).toBe(weatherData.description);
      expect(result.wind_speed).toBe(weatherData.wind_speed);
    });

    test('should return null for non-existing weather data', async () => {
      const result = await database.getWeatherData('999999', '2020-10-15');
      
      expect(result).toBeNull();
    });
  });
});
