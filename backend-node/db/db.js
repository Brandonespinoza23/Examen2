const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'estacionamiento',
    password: 'Brandon100$',
    port: 5432,
});

module.exports = pool;