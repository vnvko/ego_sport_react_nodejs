const mysql = require('mysql2');

// Create connection pool - MySQL without password
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: '', // No password
  database: process.env.DB_NAME || 'ego_sport_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Get promise-based connection
const promisePool = pool.promise();

// Test connection
pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    console.error('Vui lòng kiểm tra:');
    console.error('- MySQL không thể kết nối');
    
    return;
  }
  
  console.log('✅ Kết nối database thành công');
  
  connection.release();
});

module.exports = promisePool;