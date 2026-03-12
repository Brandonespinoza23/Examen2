const pool = require('./db/db');

async function testDB() {
    try {
        console.log("Conectando...");
        const client = await pool.connect();
        
        console.log("Buscando tabla registros...");
        const res4 = await client.query("SELECT * FROM information_schema.tables WHERE table_name = 'registros'");
        console.log("registros:", res4.rows.length > 0 ? "Existe" : "No Existe");

        console.log("Buscando tabla clientes...");
        const res5 = await client.query("SELECT * FROM information_schema.tables WHERE table_name = 'clientes'");
        console.log("clientes:", res5.rows.length > 0 ? "Existe" : "No Existe");

        if (res4.rows.length > 0) {
            console.log("\nColumnas en registros:");
            const cols4 = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'registros'");
            console.table(cols4.rows);
        }

        client.release();
        process.exit(0);
    } catch (err) {
        console.error("Error BD:", err);
        process.exit(1);
    }
}

testDB();
