const pool = require('../db/db');

// --- FLUJO DE ENTRADAS ---

const crearRegistro = async (req, res) => {
    const { cliente, vehiculo, cajon_id } = req.body;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Manejar Cliente
        let id_cliente_generado;
        const clienteExistente = await client.query(
            `SELECT id_cliente FROM clientes WHERE nombre = $1`,
            [cliente.nombre]
        );

        if (clienteExistente.rows.length > 0) {
            id_cliente_generado = clienteExistente.rows[0].id_cliente;
            await client.query(
                `UPDATE clientes SET telefono = $1 WHERE id_cliente = $2`,
                [cliente.telefono, id_cliente_generado]
            );
        } else {
            const clienteResult = await client.query(
                `INSERT INTO clientes(nombre, telefono) VALUES($1, $2) RETURNING id_cliente`,
                [cliente.nombre, cliente.telefono]
            );
            id_cliente_generado = clienteResult.rows[0].id_cliente;
        }

        // 2. Manejar Vehículo
        const vehiculoResult = await client.query(
            `INSERT INTO vehiculos(placa, tipo, id_cliente, modelo, color)
             VALUES($1, $2, $3, $4, $5)
             ON CONFLICT (placa) DO UPDATE SET 
                tipo = EXCLUDED.tipo, 
                id_cliente = EXCLUDED.id_cliente,
                modelo = EXCLUDED.modelo,
                color = EXCLUDED.color
             RETURNING id_vehiculo`,
            [vehiculo.placa, vehiculo.tipo, id_cliente_generado, vehiculo.modelo, vehiculo.color]
        );
        const id_vehiculo_generado = vehiculoResult.rows[0].id_vehiculo;

        // 3. Registrar Entrada
        await client.query(
            `INSERT INTO registros(id_vehiculo, id_cajon, estado)
             VALUES($1, $2, 'estacionado')`,
            [id_vehiculo_generado, cajon_id]
        );

        // 4. Actualizar Cajón
        await client.query(
            `UPDATE cajones SET estado='ocupado' WHERE id_cajon=$1`,
            [cajon_id]
        );

        await client.query('COMMIT');
        res.json({ mensaje: "Entrada registrada correctamente" });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error("Error al crear registro:", error);
        res.status(500).json({ error: "Error en servidor" });
    } finally {
        client.release();
    }
};

// --- FLUJO DE SALIDAS (CHECKOUT) ---

const getAutosEstacionados = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                r.id_registro, r.hora_entrada, r.hora_salida, r.estado as estado_registro,
                v.placa, v.tipo, v.modelo, v.color,
                c.nombre as nombre_cliente, c.telefono as telefono_cliente,
                cj.numero_cajon, cj.id_cajon
            FROM registros r
            JOIN vehiculos v ON r.id_vehiculo = v.id_vehiculo
            LEFT JOIN clientes c ON v.id_cliente = c.id_cliente
            JOIN cajones cj ON r.id_cajon = cj.id_cajon
            WHERE r.estado = 'estacionado'
            ORDER BY r.hora_entrada DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error("Error al obtener autos:", err);
        res.status(500).json({ error: "Error en el servidor" });
    }
};

const modificarRegistro = async (req, res) => {
    const { id_registro } = req.params;
    const { nombre_cliente, telefono_cliente, placa, tipo, modelo, color } = req.body;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        const regResult = await client.query(
            `SELECT v.id_vehiculo, v.id_cliente 
             FROM registros r
             JOIN vehiculos v ON r.id_vehiculo = v.id_vehiculo
             WHERE r.id_registro = $1`,
            [id_registro]
        );

        if (regResult.rows.length > 0) {
            const { id_vehiculo, id_cliente } = regResult.rows[0];
            if (id_cliente) {
                await client.query(
                    `UPDATE clientes SET nombre = $1, telefono = $2 WHERE id_cliente = $3`,
                    [nombre_cliente, telefono_cliente, id_cliente]
                );
            }
            await client.query(
                `UPDATE vehiculos SET placa = $1, tipo = $2, modelo = $3, color = $4 WHERE id_vehiculo = $5`,
                [placa, tipo, modelo, color, id_vehiculo]
            );
        }
        await client.query('COMMIT');
        res.json({ mensaje: "Registro modificado correctamente" });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error("Error al modificar:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    } finally {
        client.release();
    }
};

const darSalida = async (req, res) => {
    const { id_registro } = req.params;
    try {
        const result = await pool.query(
            `UPDATE registros SET hora_salida = NOW() WHERE id_registro = $1 RETURNING hora_salida`,
            [id_registro]
        );
        res.json({ mensaje: "Salida registrada", hora_salida: result.rows[0].hora_salida });
    } catch (error) {
        console.error("Error al dar salida:", error);
        res.status(500).json({ error: "Error en el servidor" });
    }
};

const cobrarRegistro = async (req, res) => {
    const { id_registro } = req.params;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const regResult = await client.query(`SELECT id_cajon FROM registros WHERE id_registro = $1`, [id_registro]);
        await client.query(`UPDATE registros SET estado = 'cobrado' WHERE id_registro = $1`, [id_registro]);
        if (regResult.rows.length > 0) {
            const cajon_id = regResult.rows[0].id_cajon;
            await client.query(`UPDATE cajones SET estado = 'libre' WHERE id_cajon = $1`, [cajon_id]);
        }
        await client.query('COMMIT');
        res.json({ mensaje: "Cobro procesado correctamente." });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error("Error al cobrar:", error);
        res.status(500).json({ error: "Error en el servidor" });
    } finally {
        client.release();
    }
};

// --- ESTADÍSTICAS ---

const getEstadisticas = async (req, res) => {
    try {
        const resultRecaudado = await pool.query(`
            SELECT COALESCE(SUM(GREATEST(CEIL(EXTRACT(EPOCH FROM (hora_salida - hora_entrada)) / 3600.0), 1) * 15), 0) AS total_recaudado
            FROM registros WHERE estado = 'cobrado' AND hora_salida IS NOT NULL
        `);
        const total_recaudado = resultRecaudado.rows[0].total_recaudado;

        const resultIngresados = await pool.query(`SELECT COUNT(*) AS vehiculos_ingresados FROM registros WHERE estado = 'estacionado'`);
        const vehiculos_ingresados = resultIngresados.rows[0].vehiculos_ingresados;

        const resultHistorial = await pool.query(`
            SELECT 
                r.id_registro, r.hora_entrada, r.hora_salida, r.estado as estado_registro,
                v.placa, v.tipo, v.modelo, v.color,
                c.nombre as nombre_cliente, c.telefono as telefono_cliente,
                cj.numero_cajon
            FROM registros r
            JOIN vehiculos v ON r.id_vehiculo = v.id_vehiculo
            LEFT JOIN clientes c ON v.id_cliente = c.id_cliente
            JOIN cajones cj ON r.id_cajon = cj.id_cajon
            ORDER BY r.hora_entrada DESC
        `);
        res.json({ total_recaudado, vehiculos_ingresados, historial: resultHistorial.rows });
    } catch (error) {
        console.error("Error al obtener estadísticas:", error);
        res.status(500).json({ error: "Error en el servidor" });
    }
};

module.exports = {
    crearRegistro,
    getAutosEstacionados,
    modificarRegistro,
    darSalida,
    cobrarRegistro,
    getEstadisticas
};