# Weather Information API

A simple REST API to get weather data by pincode and date. Caches data locally to avoid hitting external APIs repeatedly.

## What it does

- Get weather info for any pincode on a specific date
- Converts pincodes to lat/lng automatically  
- Caches data to reduce API calls
- Has proper error handling and validation
- Includes tests and docs

## Tech Stack

- Node.js + Express
- SQLite for local caching
- OpenWeather API for weather data
- Jest for testing
- Swagger for docs

## Prerequisites

- Node.js (v14+)
- npm or yarn
- OpenWeather API key (free)

## Setup

1. **Clone and install**
   ```bash
   git clone <repository-url>
   cd weather-info-api
   npm install
   ```

2. **Environment setup**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` and add your API key:
   ```env
   OPENWEATHER_API_KEY=your_key_here
   PORT=3000
   NODE_ENV=development
   ```

3. **Get API key**
   - Go to [OpenWeather API](https://openweathermap.org/api)
   - Sign up for free account
   - Get API key from dashboard
   - Add to `.env` file

## Running the Application

```bash
npm run dev
```

Server starts on `http://localhost:3000` (or port in `.env`).

## API Endpoints

### Main endpoint
```
GET /api/weather?pincode={pincode}&date={date}
```

**Params:**
- `pincode` (required): 6-digit pincode like 411014
- `date` (required): Date in YYYY-MM-DD format like 2020-10-15

**Example:**
```bash
curl "http://localhost:3000/api/weather?pincode=411014&date=2020-10-15"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "pincode": "411014",
    "date": "2020-10-15",
    "weather": {
      "temperature": 25.5,
      "humidity": 65,
      "pressure": 1013,
      "description": "scattered clouds",
      "wind_speed": 3.2
    },
    "coordinates": {
      "latitude": 18.5204,
      "longitude": 73.8567
    },
    "timestamp": "2024-01-15T10:30:00.000Z"
  },
  "source": "api",
  "message": "Weather data retrieved successfully for pincode 411014 on 2020-10-15"
}
```

### Other endpoints
- `GET /health` - Health check
- `GET /api/info` - API info
- `GET /` - Root endpoint

## API Documentation

Swagger docs at: `http://localhost:3000/api-docs`

## Testing

```bash
npm test
```

Tests are in `tests/` folder - unit tests and integration tests.

## Database Schema

Uses SQLite with 2 tables:

### pincode_coordinates
Stores pincode to lat/lng mapping.

```sql
CREATE TABLE pincode_coordinates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pincode TEXT UNIQUE NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### weather_data
Stores cached weather info.

```sql
CREATE TABLE weather_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pincode TEXT NOT NULL,
  date TEXT NOT NULL,
  temperature REAL,
  humidity INTEGER,
  pressure INTEGER,
  description TEXT,
  wind_speed REAL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(pincode, date)
);
```

## Features

- Caches pincode coordinates after first lookup
- Caches weather data by pincode and date
- Input validation for pincode format and date range
- Rate limiting (100 requests per 15 min per IP)
- Error handling with meaningful messages

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": "Both pincode and date parameters are required",
  "example": {
    "pincode": "411014",
    "date": "2020-10-15"
  }
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Pincode not found or invalid. Please check the pincode and try again."
}
```

### 503 Service Unavailable
```json
{
  "success": false,
  "error": "Weather service is temporarily unavailable. Please try again later."
}
```

## Testing with Postman

Import the `Weather_API.postman_collection.json` file and set `base_url` to `http://localhost:3000`.

## Project Structure

```
weather-info-api/
├── src/
│   ├── config/database.js       # DB config
│   ├── controllers/weatherController.js # Request handlers
│   ├── middleware/errorHandler.js # Error handling
│   ├── routes/weatherRoutes.js  # API routes
│   ├── services/weatherService.js # Business logic
│   └── app.js                   # Main app
├── tests/                       # Tests
├── package.json                 # Dependencies
└── README.md                    # This file
```

## License

MIT License



THE ENTIRE PROJECT SEEMS QUITE AI CREATED ONE..MAKE AS IF LIKE A HUMAN HAVE DONE THIS AND KEEP NO EVIDENCE OF AI