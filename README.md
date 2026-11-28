# CRUD de Clientes — Node.js, Express, SQLite y JavaScript puro

Proyecto educativo completo para aprender qué es un CRUD (Create, Read, Update, Delete) construyendo una aplicación funcional desde cero.

## Tecnologías

- **Frontend:** HTML5 semántico, CSS3 (responsive) y JavaScript puro con `fetch()`.
- **Backend:** Node.js + Express como API REST.
- **Base de datos:** SQLite (con `better-sqlite3`), usando consultas parametrizadas contra inyección SQL.
- Variables de entorno con `dotenv` y CORS configurado con lista blanca de orígenes.

## Estructura del proyecto

```
crud-clientes/
├── backend/                          # API REST (Node.js + Express)
│   ├── database/
│   │   └── init.sql                  # Script SQL: tabla + datos de ejemplo
│   ├── src/
│   │   ├── config/db.js              # Conexión a SQLite
│   │   ├── controllers/cliente.controller.js  # Lógica de cada operación CRUD
│   │   ├── routes/cliente.routes.js  # Definición de rutas de la API
│   │   ├── app.js                    # Configuración de Express (CORS, JSON, rutas)
│   │   └── server.js                 # Arranque del servidor
│   ├── .env.example                  # Plantilla de variables de entorno
│   └── package.json
└── frontend/                         # Página web (HTML + CSS + JS puro)
    ├── css/styles.css
    ├── js/app.js
    └── index.html
```

## Endpoints de la API

| Operación | Método HTTP | Ruta                | Sentencia SQL |
|-----------|-------------|---------------------|---------------|
| Listar    | GET         | `/api/clientes`     | `SELECT`      |
| Obtener   | GET         | `/api/clientes/:id` | `SELECT`      |
| Crear     | POST        | `/api/clientes`     | `INSERT`      |
| Actualizar| PUT         | `/api/clientes/:id` | `UPDATE`      |
| Eliminar  | DELETE      | `/api/clientes/:id` | `DELETE`      |

## Cómo ejecutar

### Requisitos

- Node.js 18 o superior (<https://nodejs.org>)

### Backend

```bash
cd backend
cp .env.example .env   # en Windows: copy .env.example .env
npm install
npm run dev            # servidor con reinicio automático en http://localhost:3000
```

La base de datos `database/clientes.db` se crea automáticamente en el primer arranque, con la tabla y 3 clientes de ejemplo.

### Frontend

Abre la carpeta del proyecto en VS Code e instala la extensión **Live Server**. Luego haz clic derecho sobre `frontend/index.html` → *Open with Live Server* (se abrirá en `http://127.0.0.1:5500`).

Alternativa sin extensiones:

```bash
npx serve frontend -l 5500
```

> ⚠️ No abras el HTML con doble clic (`file://`): el navegador bloqueará las peticiones por CORS. Sírvelo siempre por HTTP.

## Probar la API con curl

```bash
curl http://localhost:3000/api/clientes
curl -X POST http://localhost:3000/api/clientes -H "Content-Type: application/json" -d "{\"nombre\":\"Pedro Pérez\",\"email\":\"pedro@example.com\",\"telefono\":\"+57 303 123 4567\"}"
curl -X PUT http://localhost:3000/api/clientes/1 -H "Content-Type: application/json" -d "{\"nombre\":\"Ana García López\",\"email\":\"ana@example.com\",\"telefono\":\"+57 300 999 8877\"}"
curl -X DELETE http://localhost:3000/api/clientes/1
```

## Variables de entorno (backend/.env)

| Variable           | Descripción                                          | Valor por defecto                     |
|--------------------|------------------------------------------------------|---------------------------------------|
| `PORT`             | Puerto de la API                                     | `3000`                                |
| `DB_PATH`          | Ruta del archivo SQLite (relativa a `backend/`)      | `./database/clientes.db`              |
| `FRONTEND_ORIGIN`  | Orígenes permitidos por CORS, separados por coma     | `http://127.0.0.1:5500`               |

## Ideas para mejorar

1. **Paginación** con `LIMIT ? OFFSET ?` y botones de navegación.
2. **Búsqueda en tiempo real** con `LIKE ?` y *debouncing* en el frontend.
3. **Autenticación con JWT**: tabla de usuarios, login y rutas protegidas con middleware.
