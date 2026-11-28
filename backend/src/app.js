// ============================================================
// Configuración de la aplicación Express
// ============================================================
// Este archivo arma el "rompecabezas": middlewares (CORS, JSON),
// rutas, manejo de 404 y manejador central de errores.
// Se separa del server.js para poder testear la app sin
// levantar el puerto (buena práctica).

const express = require('express');
const cors = require('cors');
const rutasClientes = require('./routes/cliente.routes');

const app = express();

// ------------------------------------------------------------
// CORS (Cross-Origin Resource Sharing)
// ------------------------------------------------------------
// El frontend (puerto 5500) y la API (puerto 3000) tienen
// orígenes distintos, y los navegadores BLOQUEAN las peticiones
// entre orígenes distintos por seguridad... salvo que el
// servidor diga explícitamente "yo permito ese origen".
// Eso es CORS. Configuramos una lista blanca (whitelist) con
// los orígenes del .env, en lugar de permitir todos ("*"),
// que sería inseguro en producción.
const origenesPermitidos = (process.env.FRONTEND_ORIGIN || 'http://127.0.0.1:5500')
  .split(',')                       // "origen1,origen2" → ['origen1', 'origen2']
  .map((origen) => origen.trim());  // quitamos espacios sobrantes

app.use(cors({ origin: origenesPermitidos }));

// ------------------------------------------------------------
// Parseo de JSON: convierte el cuerpo de la petición en un
// objeto JavaScript accesible como req.body
// ------------------------------------------------------------
app.use(express.json());

// Ruta de bienvenida (útil para comprobar que la API vive)
app.get('/api', (req, res) => {
  res.json({
    mensaje: 'API REST del CRUD de clientes',
    endpoints: {
      listar: 'GET /api/clientes',
      obtenerUno: 'GET /api/clientes/:id',
      crear: 'POST /api/clientes',
      actualizar: 'PUT /api/clientes/:id',
      eliminar: 'DELETE /api/clientes/:id',
    },
  });
});

// Montamos las rutas de clientes bajo el prefijo /api/clientes
app.use('/api/clientes', rutasClientes);

// ------------------------------------------------------------
// Manejo de rutas inexistentes (404)
// Debe ir DESPUÉS de todas las rutas reales.
// ------------------------------------------------------------
app.use((req, res) => {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
});

// ------------------------------------------------------------
// Manejador CENTRAL de errores (4 parámetros = Express lo
// reconoce como middleware de error). Aquí llegan todos los
// errores enviados con next(error) desde los controladores.
// ------------------------------------------------------------
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  // En desarrollo mostramos el error real en la consola...
  console.error('❌ Error:', error.message);
  // ...pero al cliente le damos un mensaje genérico para no
  // filtrar detalles internos del servidor.
  res.status(500).json({ error: 'Error interno del servidor. Revisa la consola del backend.' });
});

module.exports = app;
