const express = require('express');
const { getWeatherByPincode, getApiInfo, testCoords } = require('../controllers/weatherController');

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     WeatherResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         data:
 *           type: object
 *           properties:
 *             pincode:
 *               type: string
 *               example: "411014"
 *             date:
 *               type: string
 *               example: "2020-10-15"
 *             weather:
 *               type: object
 *               properties:
 *                 temperature:
 *                   type: number
 *                   example: 25.5
 *                 humidity:
 *                   type: integer
 *                   example: 65
 *                 pressure:
 *                   type: integer
 *                   example: 1013
 *                 description:
 *                   type: string
 *                   example: "scattered clouds"
 *                 wind_speed:
 *                   type: number
 *                   example: 3.2
 *             coordinates:
 *               type: object
 *               properties:
 *                 latitude:
 *                   type: number
 *                   example: 18.5204
 *                 longitude:
 *                   type: number
 *                   example: 73.8567
 *             timestamp:
 *               type: string
 *               example: "2024-01-15T10:30:00.000Z"
 *         source:
 *           type: string
 *           example: "api"
 *         message:
 *           type: string
 *           example: "Weather data retrieved successfully for pincode 411014 on 2020-10-15"
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         error:
 *           type: string
 *           example: "Both pincode and date parameters are required"
 *         example:
 *           type: object
 *           properties:
 *             pincode:
 *               type: string
 *               example: "411014"
 *             date:
 *               type: string
 *               example: "2020-10-15"
 */

/**
 * @swagger
 * /api/weather:
 *   get:
 *     summary: Get weather information for a pincode on a specific date
 *     description: Retrieves weather data for a given pincode and date. The API optimizes calls by caching data and coordinates.
 *     tags: [Weather]
 *     parameters:
 *       - in: query
 *         name: pincode
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^\d{6}$'
 *         description: 6-digit pincode (e.g., 411014)
 *         example: "411014"
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *           pattern: '^\d{4}-\d{2}-\d{2}$'
 *         description: Date in YYYY-MM-DD format (e.g., 2020-10-15)
 *         example: "2020-10-15"
 *     responses:
 *       200:
 *         description: Weather data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/WeatherResponse'
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Not found - Pincode or weather data not available
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       503:
 *         description: Service unavailable - Weather service temporarily unavailable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/weather', getWeatherByPincode);

/**
 * @swagger
 * /api/coords:
 *   get:
 *     summary: Test coordinates lookup for a pincode
 *     description: Returns coordinates for a given pincode without fetching weather data
 *     tags: [Testing]
 *     parameters:
 *       - in: query
 *         name: pincode
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^\d{6}$'
 *         description: 6-digit pincode (e.g., 641022)
 *         example: "641022"
 *     responses:
 *       200:
 *         description: Coordinates found successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     pincode:
 *                       type: string
 *                       example: "641022"
 *                     latitude:
 *                       type: number
 *                       example: 11.0168
 *                     longitude:
 *                       type: number
 *                       example: 76.9558
 *                 message:
 *                   type: string
 *                   example: "Coordinates found for pincode 641022"
 *       404:
 *         description: Pincode not found
 */
router.get('/coords', testCoords);

/**
 * @swagger
 * /api/info:
 *   get:
 *     summary: Get API information and documentation
 *     description: Returns information about the API endpoints and features
 *     tags: [Info]
 *     responses:
 *       200:
 *         description: API information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                       example: "Weather Information API"
 *                     version:
 *                       type: string
 *                       example: "1.0.0"
 *                     description:
 *                       type: string
 *                       example: "REST API for weather information by pincode and date"
 */
router.get('/info', getApiInfo);

module.exports = router;
