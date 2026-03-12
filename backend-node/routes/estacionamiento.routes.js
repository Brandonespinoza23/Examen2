const express = require('express');
const router = express.Router();
const estacionamientoController = require('../controller/estacionamiento.controller');

// Entradas
router.post('/entradas', estacionamientoController.crearRegistro);

// Autos estacionados
router.get('/autos', estacionamientoController.getAutosEstacionados);

// Modificar
router.put('/modificar/:id_registro', estacionamientoController.modificarRegistro);

// Salidas y Cobros
router.put('/salida/:id_registro', estacionamientoController.darSalida);
router.put('/cobrar/:id_registro', estacionamientoController.cobrarRegistro);

// Estadísticas
router.get('/estadisticas', estacionamientoController.getEstadisticas);

module.exports = router;
