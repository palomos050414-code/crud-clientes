// ============================================================
// Punto de entrada: arranca el servidor HTTP
// ============================================================

// IMPORTANTE: dotenv debe cargarse ANTES que cualquier módulo
// que use process.env (como app.js → db.js).
require('dotenv').config();

const app = require('./app');

const PUERTO = process.env.PORT || 3000;

app.listen(PUERTO, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PUERTO}`);
  console.log(`📋 Prueba la API en   http://localhost:${PUERTO}/api`);
});
