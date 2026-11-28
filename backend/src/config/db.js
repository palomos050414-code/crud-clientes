// ============================================================
// Configuración de la conexión a la base de datos (SQLite)
// ============================================================
// Este módulo abre la conexión UNA sola vez y la exporta.
// Así, todos los controladores comparten la misma conexión
// (patrón "singleton"), que es lo recomendado en aplicaciones
// pequeñas y medianas.

const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

// Convertimos la ruta del .env a una ruta absoluta.
// process.cwd() es la carpeta desde donde ejecutas "npm run dev"
// (debe ser la carpeta backend/).
const rutaBaseDatos = path.resolve(process.cwd(), process.env.DB_PATH || './database/clientes.db');

// Si el archivo no existe, better-sqlite3 lo crea automáticamente.
const db = new Database(rutaBaseDatos);

// WAL (Write-Ahead Logging): mejora el rendimiento y permite
// lecturas mientras hay una escritura en curso.
db.pragma('journal_mode = WAL');

// Ejecutamos el script SQL inicial (tabla + datos de ejemplo).
// Como usa "IF NOT EXISTS" e "INSERT OR IGNORE", es seguro
// ejecutarlo en cada arranque del servidor.
const rutaScriptSQL = path.join(__dirname, '..', '..', 'database', 'init.sql');
const scriptSQL = fs.readFileSync(rutaScriptSQL, 'utf-8');
db.exec(scriptSQL);

console.log(`📦 Base de datos lista en: ${rutaBaseDatos}`);

module.exports = db;
