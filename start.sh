#!/bin/bash

echo "🌤️  Weather Information API"
echo "=========================="

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cp env.example .env
    echo "📝 Please edit .env file and add your OpenWeather API key"
    echo "🔑 Get your API key from: https://openweathermap.org/api"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Run tests first
echo "🧪 Running tests..."
npm test

# Start the server
echo "🚀 Starting Weather API server..."
npm run dev

