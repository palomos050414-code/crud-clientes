// ============================================================
// Controlador de clientes: la lógica de cada operación CRUD
// ============================================================
// Cada función representa una operación y sigue el patrón:
//   1. Validar los datos de entrada
//   2. Ejecutar la consulta SQL (SIEMPRE parametrizada con ?)
//   3. Responder con JSON y el código de estado HTTP adecuado
// Si algo inesperado falla, se pasa el error al manejador
// central de errores con next(error).

const db = require('../config/db');

// ------------------------------------------------------------
// Validación reutilizable para crear y actualizar clientes
// Devuelve una lista de errores (vacía si todo está bien).
// ------------------------------------------------------------
function validarCliente({ nombre, email, telefono }) {
  const errores = [];

  if (!nombre || nombre.trim().length < 3) {
    errores.push('El nombre es obligatorio y debe tener al menos 3 caracteres.');
  }
  if (nombre && nombre.trim().length > 100) {
    errores.push('El nombre no puede superar los 100 caracteres.');
  }

  // Expresión regular sencilla para validar formato de correo
  const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !formatoEmail.test(email.trim())) {
    errores.push('El correo electrónico no tiene un formato válido (ej: nombre@dominio.com).');
  }

  if (!telefono || telefono.trim().length < 7) {
    errores.push('El teléfono es obligatorio y debe tener al menos 7 caracteres.');
  }

  return errores;
}

// ------------------------------------------------------------
// Convierte req.params.id en un número entero válido.
// Devuelve null si el id no es un número.
// ------------------------------------------------------------
function obtenerIdDeLaPeticion(req) {
  const id = Number.parseInt(req.params.id, 10);
  return Number.isNaN(id) ? null : id;
}

// ------------------------------------------------------------
// READ (listar): GET /api/clientes
// SQL: SELECT | HTTP: GET | Respuesta: 200
// ------------------------------------------------------------
function listarClientes(req, res, next) {
  try {
    // .all() devuelve un arreglo con todas las filas
    const clientes = db
      .prepare('SELECT id, nombre, email, telefono, creado_en FROM clientes ORDER BY nombre ASC')
      .all();

    res.status(200).json(clientes);
  } catch (error) {
    next(error);
  }
}

// ------------------------------------------------------------
// READ (uno): GET /api/clientes/:id
// SQL: SELECT | HTTP: GET | Respuesta: 200 o 404
// ------------------------------------------------------------
function obtenerCliente(req, res, next) {
  try {
    const id = obtenerIdDeLaPeticion(req);
    if (id === null) {
      return res.status(400).json({ error: 'El id debe ser un número entero.' });
    }

    // El ? es un PARÁMETRO: el valor se envía separado de la
    // consulta, por lo que es imposible inyectar SQL.
    // .get() devuelve una sola fila (o undefined si no existe).
    const cliente = db
      .prepare('SELECT id, nombre, email, telefono, creado_en FROM clientes WHERE id = ?')
      .get(id);

    if (!cliente) {
      return res.status(404).json({ error: `No existe ningún cliente con el id ${id}.` });
    }

    res.status(200).json(cliente);
  } catch (error) {
    next(error);
  }
}

// ------------------------------------------------------------
// CREATE: POST /api/clientes
// SQL: INSERT | HTTP: POST | Respuesta: 201, 400 o 409
// ------------------------------------------------------------
function crearCliente(req, res, next) {
  try {
    const { nombre, email, telefono } = req.body;

    // 1. Validar los datos recibidos
    const errores = validarCliente(req.body);
    if (errores.length > 0) {
      // 400 = "la petición está mal hecha"
      return res.status(400).json({ errores });
    }

    // 2. INSERT parametrizado (los ? se rellenan en orden y de
    //    forma segura). .run() devuelve información del resultado.
    const resultado = db
      .prepare('INSERT INTO clientes (nombre, email, telefono) VALUES (?, ?, ?)')
      .run(nombre.trim(), email.trim().toLowerCase(), telefono.trim());

    // 3. Devolvemos el cliente ya creado (con su id y fecha)
    const nuevoCliente = db
      .prepare('SELECT id, nombre, email, telefono, creado_en FROM clientes WHERE id = ?')
      .get(resultado.lastInsertRowid);

    // 201 = "recurso creado con éxito"
    res.status(201).json(nuevoCliente);
  } catch (error) {
    // Si el email ya existe, SQLite lanza esta restricción UNIQUE
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      // 409 = "conflicto con el estado actual del recurso"
      return res.status(409).json({ error: 'Ya existe un cliente registrado con ese correo electrónico.' });
    }
    next(error);
  }
}

// ------------------------------------------------------------
// UPDATE: PUT /api/clientes/:id
// SQL: UPDATE | HTTP: PUT | Respuesta: 200, 400, 404 o 409
// ------------------------------------------------------------
function actualizarCliente(req, res, next) {
  try {
    const id = obtenerIdDeLaPeticion(req);
    if (id === null) {
      return res.status(400).json({ error: 'El id debe ser un número entero.' });
    }

    const { nombre, email, telefono } = req.body;

    const errores = validarCliente(req.body);
    if (errores.length > 0) {
      return res.status(400).json({ errores });
    }

    // Verificamos que el cliente exista antes de actualizarlo
    const clienteExiste = db.prepare('SELECT id FROM clientes WHERE id = ?').get(id);
    if (!clienteExiste) {
      return res.status(404).json({ error: `No existe ningún cliente con el id ${id}.` });
    }

    // UPDATE parametrizado
    db.prepare('UPDATE clientes SET nombre = ?, email = ?, telefono = ? WHERE id = ?')
      .run(nombre.trim(), email.trim().toLowerCase(), telefono.trim(), id);

    // Devolvemos el cliente con los datos ya actualizados
    const clienteActualizado = db
      .prepare('SELECT id, nombre, email, telefono, creado_en FROM clientes WHERE id = ?')
      .get(id);

    res.status(200).json(clienteActualizado);
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Otro cliente ya está registrado con ese correo electrónico.' });
    }
    next(error);
  }
}

// ------------------------------------------------------------
// DELETE: DELETE /api/clientes/:id
// SQL: DELETE | HTTP: DELETE | Respuesta: 200 o 404
// ------------------------------------------------------------
function eliminarCliente(req, res, next) {
  try {
    const id = obtenerIdDeLaPeticion(req);
    if (id === null) {
      return res.status(400).json({ error: 'El id debe ser un número entero.' });
    }

    const resultado = db.prepare('DELETE FROM clientes WHERE id = ?').run(id);

    // changes = cantidad de filas afectadas. Si es 0, el id no existía.
    if (resultado.changes === 0) {
      return res.status(404).json({ error: `No existe ningún cliente con el id ${id}.` });
    }

    res.status(200).json({ mensaje: `Cliente con id ${id} eliminado correctamente.` });
  } catch (error) {
    next(error);
  }
}

// Exportamos todas las funciones para usarlas en las rutas
module.exports = {
  listarClientes,
  obtenerCliente,
  crearCliente,
  actualizarCliente,
  eliminarCliente,
};
