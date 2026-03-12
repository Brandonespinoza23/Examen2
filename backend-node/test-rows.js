const pool = require('./db/db');

async function testDB() {
    try {
        const client = await pool.connect();
        
        console.log("--- VEHICULOS ---");
        const resVehiculos = await client.query("SELECT * FROM vehiculos");
        console.table(resVehiculos.rows);

        console.log("\n--- REGISTROS ---");
        const resRegistros = await client.query("SELECT * FROM registros");
        console.table(resRegistros.rows);

        client.release();
        process.exit(0);
    } catch (err) {
        console.error("Error BD:", err);
        process.exit(1);
    }
}

testDB();
