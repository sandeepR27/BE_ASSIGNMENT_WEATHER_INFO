const sqlite3 = require('sqlite3').verbose();

let db = null;
const dbPath = process.env.DB_PATH || './weather_data.db';

async function initialize() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('DB connection failed:', err.message);
        reject(err);
      } else {
        console.log('Connected to SQLite database');
        createTables().then(resolve).catch(reject);
      }
    });
  });
}

async function createTables() {
  const pincodeTable = `
    CREATE TABLE IF NOT EXISTS pincode_coordinates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pincode TEXT UNIQUE NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      city TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const weatherTable = `
    CREATE TABLE IF NOT EXISTS weather_data (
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
    )
  `;

  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(pincodeTable, (err) => {
        if (err) {
          console.error('Pincode table creation failed:', err.message);
          reject(err);
        } else {
          db.run(weatherTable, (err) => {
            if (err) {
              console.error('Weather table creation failed:', err.message);
              reject(err);
            } else {
              console.log('Database tables created successfully');
              resolve();
            }
          });
        }
      });
    });
  });
}

async function savePincodeCoordinates(pincode, lat, lng, city = null) {
  const sql = `
    INSERT OR REPLACE INTO pincode_coordinates (pincode, latitude, longitude, city, updated_at)
    VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
  `;

  return new Promise((resolve, reject) => {
    db.run(sql, [pincode, lat, lng, city], function(err) {
      if (err) {
        reject(err);
      } else {
        resolve(this.lastID);
      }
    });
  });
}

async function getPincodeCoordinates(pincode) {
  const sql = 'SELECT latitude, longitude, city FROM pincode_coordinates WHERE pincode = ?';

  return new Promise((resolve, reject) => {
    db.get(sql, [pincode], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row || null);
      }
    });
  });
}

async function saveWeatherData(pincode, date, data) {
  const sql = `
    INSERT OR REPLACE INTO weather_data 
    (pincode, date, temperature, humidity, pressure, description, wind_speed)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  const vals = [
    pincode,
    date,
    data.temperature,
    data.humidity,
    data.pressure,
    data.description,
    data.wind_speed
  ];

  return new Promise((resolve, reject) => {
    db.run(sql, vals, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve(this.lastID);
      }
    });
  });
}

async function getWeatherData(pincode, date) {
  const sql = 'SELECT * FROM weather_data WHERE pincode = ? AND date = ?';

  return new Promise((resolve, reject) => {
    db.get(sql, [pincode, date], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row || null);
      }
    });
  });
}

async function close() {
  return new Promise((resolve, reject) => {
    if (db) {
      db.close((err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Database connection closed');
          resolve();
        }
      });
    } else {
      resolve();
    }
  });
}

module.exports = {
  initialize,
  createTables,
  savePincodeCoordinates,
  getPincodeCoordinates,
  saveWeatherData,
  getWeatherData,
  close
};
