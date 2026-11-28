// ============================================================
// Rutas de la API de clientes
// ============================================================
// Aquí solo DECIDIMOS qué URL ejecuta qué función del
// controlador. No hay lógica, es un "mapa" de la API.
//
//   GET    /api/clientes      → listar todos   (READ)
//   GET    /api/clientes/:id  → obtener uno    (READ)
//   POST   /api/clientes      → crear          (CREATE)
//   PUT    /api/clientes/:id  → actualizar     (UPDATE)
//   DELETE /api/clientes/:id  → eliminar       (DELETE)

const express = require('express');
const controlador = require('../controllers/cliente.controller');

const router = express.Router();

router.get('/', controlador.listarClientes);
router.get('/:id', controlador.obtenerCliente);
router.post('/', controlador.crearCliente);
router.put('/:id', controlador.actualizarCliente);
router.delete('/:id', controlador.eliminarCliente);

module.exports = router;
