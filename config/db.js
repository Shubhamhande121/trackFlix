require('dotenv').config();   
 
const mysql = require("mysql2");

console.log('🔌 Connecting to database...');
console.log('📊 Host:', process.env.DB_HOST);
console.log('💾 Database:', process.env.DB_NAME);

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
    ssl: {
        rejectUnauthorized: false
    },
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 10000
});

// Test connection
pool.getConnection((err, connection) => {
    if (err) {
        console.log("❌ Database connection failed:", err.message);
        console.log("💡 Solution: Add your IP to Remote MySQL in Hostinger");
    } else {
        console.log("✅ Database connected successfully!");
        connection.release();
    }
});

// ✅ Export the pool directly (no promise wrapper)
module.exports = pool;