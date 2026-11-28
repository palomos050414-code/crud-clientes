// ============================================================
// Lógica del frontend: consume la API REST con fetch()
// ============================================================

// URL base de la API (el backend debe estar corriendo en el puerto 3000)
const API_URL = 'http://localhost:3000/api/clientes';

// ------------------------------------------------------------
// Referencias a los elementos del DOM (se obtienen una sola vez)
// ------------------------------------------------------------
const formulario = document.getElementById('formulario-cliente');
const inputId = document.getElementById('cliente-id');
const inputNombre = document.getElementById('nombre');
const inputEmail = document.getElementById('email');
const inputTelefono = document.getElementById('telefono');
const botonGuardar = document.getElementById('boton-guardar');
const botonCancelar = document.getElementById('boton-cancelar');
const tituloFormulario = document.getElementById('titulo-formulario');
const tablaClientes = document.getElementById('tabla-clientes');
const contador = document.getElementById('contador');
const zonaMensajes = document.getElementById('mensajes');

// ------------------------------------------------------------
// Utilidad: escapar HTML para evitar XSS.
// Los nombres vienen de la base de datos; si alguien guardara
// "<script>...</script>" como nombre, esto impide que se
// ejecute al renderizar la tabla.
// ------------------------------------------------------------
function escaparHTML(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

// ------------------------------------------------------------
// Mostrar mensajes de éxito o error (desaparecen solos a los 4s)
// ------------------------------------------------------------
function mostrarMensaje(texto, tipo = 'exito') {
  const mensaje = document.createElement('div');
  mensaje.className = `mensaje ${tipo}`;
  mensaje.textContent = texto;
  zonaMensajes.appendChild(mensaje);

  setTimeout(() => {
    mensaje.remove();
  }, 4000);
}

// ------------------------------------------------------------
// READ: cargar la lista de clientes desde la API y pintarla
// ------------------------------------------------------------
async function cargarClientes() {
  tablaClientes.innerHTML = '<tr><td colspan="5" class="vacio">Cargando clientes…</td></tr>';

  try {
    const respuesta = await fetch(API_URL);

    if (!respuesta.ok) {
      throw new Error(`El servidor respondió con el estado ${respuesta.status}`);
    }

    const clientes = await respuesta.json();

    if (clientes.length === 0) {
      tablaClientes.innerHTML = '<tr><td colspan="5" class="vacio">No hay clientes registrados. ¡Agrega el primero con el formulario!</td></tr>';
      contador.textContent = '';
      return;
    }

    contador.textContent = `(${clientes.length})`;

    // Construimos las filas de la tabla con plantilla de texto.
    // Los botones guardan el id en data-id para saber a quién
    // editar o eliminar cuando se haga clic.
    tablaClientes.innerHTML = clientes
      .map(
        (cliente) => `
        <tr>
          <td>${cliente.id}</td>
          <td>${escaparHTML(cliente.nombre)}</td>
          <td>${escaparHTML(cliente.email)}</td>
          <td>${escaparHTML(cliente.telefono)}</td>
          <td class="acciones">
            <button class="boton boton-editar" data-accion="editar" data-id="${cliente.id}">Editar</button>
            <button class="boton boton-eliminar" data-accion="eliminar" data-id="${cliente.id}">Eliminar</button>
          </td>
        </tr>`
      )
      .join('');
  } catch (error) {
    tablaClientes.innerHTML = '<tr><td colspan="5" class="vacio">Error al cargar los clientes.</td></tr>';
    mostrarMensaje(`No se pudo conectar con la API: ${error.message}. Verifica que el backend esté corriendo.`, 'error');
    console.error(error);
  }
}

// ------------------------------------------------------------
// Validación del formulario en el cliente (complementa la del
// servidor, que es la que de verdad importa por seguridad).
// Devuelve una lista de errores; vacía si todo es válido.
// ------------------------------------------------------------
function validarFormulario() {
  const errores = [];
  const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Limpiamos marcas de "inválido" de validaciones anteriores
  [inputNombre, inputEmail, inputTelefono].forEach((input) => input.classList.remove('invalido'));

  if (inputNombre.value.trim().length < 3) {
    errores.push('El nombre debe tener al menos 3 caracteres.');
    inputNombre.classList.add('invalido');
  }
  if (!formatoEmail.test(inputEmail.value.trim())) {
    errores.push('El correo electrónico no es válido.');
    inputEmail.classList.add('invalido');
  }
  if (inputTelefono.value.trim().length < 7) {
    errores.push('El teléfono debe tener al menos 7 caracteres.');
    inputTelefono.classList.add('invalido');
  }

  return errores;
}

// ------------------------------------------------------------
// CREATE / UPDATE: envío del formulario.
// Si el campo oculto "cliente-id" tiene valor, editamos (PUT);
// si está vacío, creamos (POST).
// ------------------------------------------------------------
async function manejarEnvio(evento) {
  // Evitamos que la página se recargue al enviar el formulario
  evento.preventDefault();

  // 1. Validar en el cliente antes de gastar una petición
  const errores = validarFormulario();
  if (errores.length > 0) {
    mostrarMensaje(errores.join(' '), 'error');
    return;
  }

  const id = inputId.value; // vacío → crear; con número → actualizar
  const esEdicion = id !== '';

  // 2. Preparar el cuerpo de la petición
  const datos = {
    nombre: inputNombre.value.trim(),
    email: inputEmail.value.trim(),
    telefono: inputTelefono.value.trim(),
  };

  botonGuardar.disabled = true; // evitamos doble clic

  try {
    const respuesta = await fetch(esEdicion ? `${API_URL}/${id}` : API_URL, {
      method: esEdicion ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    });

    const resultado = await respuesta.json();

    // 3. Interpretar la respuesta del servidor
    if (!respuesta.ok) {
      // El backend devuelve { error } o { errores: [...] }
      const textoError = resultado.errores
        ? resultado.errores.join(' ')
        : resultado.error || 'Ocurrió un error inesperado.';
      mostrarMensaje(textoError, 'error');
      return;
    }

    mostrarMensaje(
      esEdicion
        ? `Cliente "${resultado.nombre}" actualizado correctamente.`
        : `Cliente "${resultado.nombre}" creado correctamente.`,
      'exito'
    );

    resetearFormulario();
    await cargarClientes(); // READ: refrescamos la tabla
  } catch (error) {
    mostrarMensaje(`Error de conexión: ${error.message}`, 'error');
    console.error(error);
  } finally {
    botonGuardar.disabled = false;
  }
}

// ------------------------------------------------------------
// Preparar el formulario para EDITAR un cliente:
// pedimos sus datos actuales (GET /api/clientes/:id) y los
// colocamos en los campos.
// ------------------------------------------------------------
async function prepararEdicion(id) {
  try {
    const respuesta = await fetch(`${API_URL}/${id}`);
    if (!respuesta.ok) {
      throw new Error('No se pudo obtener el cliente.');
    }

    const cliente = await respuesta.json();

    inputId.value = cliente.id;
    inputNombre.value = cliente.nombre;
    inputEmail.value = cliente.email;
    inputTelefono.value = cliente.telefono;

    tituloFormulario.textContent = `Editar cliente #${cliente.id}`;
    botonGuardar.textContent = 'Actualizar';
    botonCancelar.classList.remove('oculto');

    // Llevamos el foco al formulario para comodidad del usuario
    formulario.scrollIntoView({ behavior: 'smooth' });
    inputNombre.focus();
  } catch (error) {
    mostrarMensaje(error.message, 'error');
    console.error(error);
  }
}

// ------------------------------------------------------------
// DELETE: eliminar un cliente tras confirmación del usuario
// ------------------------------------------------------------
async function eliminarCliente(id) {
  const confirmar = window.confirm('¿Seguro que deseas eliminar este cliente? Esta acción no se puede deshacer.');
  if (!confirmar) return;

  try {
    const respuesta = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      mostrarMensaje(resultado.error || 'No se pudo eliminar el cliente.', 'error');
      return;
    }

    mostrarMensaje(resultado.mensaje, 'exito');

    // Si estábamos editando justo al cliente eliminado, limpiamos
    if (inputId.value === String(id)) {
      resetearFormulario();
    }

    await cargarClientes(); // refrescamos la tabla
  } catch (error) {
    mostrarMensaje(`Error de conexión: ${error.message}`, 'error');
    console.error(error);
  }
}

// ------------------------------------------------------------
// Devolver el formulario a su estado "crear cliente nuevo"
// ------------------------------------------------------------
function resetearFormulario() {
  formulario.reset();
  inputId.value = '';
  tituloFormulario.textContent = 'Agregar cliente';
  botonGuardar.textContent = 'Guardar';
  botonCancelar.classList.add('oculto');
  [inputNombre, inputEmail, inputTelefono].forEach((input) => input.classList.remove('invalido'));
}

// ------------------------------------------------------------
// Delegación de eventos en la tabla:
// un solo listener para todos los botones Editar/Eliminar
// (incluso los que se crean dinámicamente después).
// ------------------------------------------------------------
function manejarClickEnTabla(evento) {
  const boton = evento.target.closest('button[data-accion]');
  if (!boton) return; // el clic no fue en un botón de acción

  const { accion, id } = boton.dataset;

  if (accion === 'editar') {
    prepararEdicion(id);
  } else if (accion === 'eliminar') {
    eliminarCliente(id);
  }
}

// ------------------------------------------------------------
// Registro de eventos e inicialización
// ------------------------------------------------------------
formulario.addEventListener('submit', manejarEnvio);
botonCancelar.addEventListener('click', resetearFormulario);
tablaClientes.addEventListener('click', manejarClickEnTabla);

// Al cargar la página, traemos los clientes de la base de datos
document.addEventListener('DOMContentLoaded', cargarClientes);
