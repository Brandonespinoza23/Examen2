const express = require('express');
const cors = require('cors');
const pool = require('./db/db');

// Importar Rutas
const usuarioRoutes = require('./routes/usuario.routes');
const estacionamientoRoutes = require('./routes/estacionamiento.routes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Probar conexión a la base de datos
pool.connect()
  .then(() => console.log("PostgreSQL conectado"))
  .catch(err => console.error("Error de conexión a PostgreSQL:", err));

// Rutas
app.use('/api/usuarios', usuarioRoutes);
app.use('/api', estacionamientoRoutes);

// Fix: La ruta /entradas en el frontend no usa el prefijo /api
const estacionamientoController = require('./controller/estacionamiento.controller');
app.post('/entradas', estacionamientoController.crearRegistro);


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});