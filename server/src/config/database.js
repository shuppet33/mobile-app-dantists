import mysql from 'mysql2/promise';
import 'dotenv/config';

export const database = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'dental_clinic',
    timezone: process.env.CLINIC_UTC_OFFSET || '+03:00',
    dateStrings: true,
    decimalNumbers: true,
    waitForConnections: true,
    connectionLimit: 10
});

database.on('connection', connection => {
    connection.query('SET time_zone = ?', [process.env.CLINIC_UTC_OFFSET || '+03:00']);
});
