-- ============================================================
-- Script de inicialización de la base de datos
-- ============================================================
-- En SQLite la "base de datos" completa es un simple archivo
-- (clientes.db). Por eso NO existe "CREATE DATABASE" como en
-- MySQL o PostgreSQL: el archivo se crea al abrir la conexión.
-- Este script se ejecuta automáticamente desde src/config/db.js

-- Tabla principal del CRUD.
-- IF NOT EXISTS evita un error si la tabla ya fue creada antes.
CREATE TABLE IF NOT EXISTS clientes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,  -- clave primaria, se genera sola
    nombre     TEXT    NOT NULL,                   -- obligatorio
    email      TEXT    NOT NULL UNIQUE,            -- obligatorio y sin duplicados
    telefono   TEXT    NOT NULL,                   -- obligatorio
    creado_en  TEXT    NOT NULL DEFAULT (datetime('now'))  -- fecha automática (UTC)
);

-- Datos de ejemplo para no empezar con la tabla vacía.
-- INSERT OR IGNORE: si el email ya existe (restricción UNIQUE),
-- la fila se ignora en vez de lanzar un error. Así podemos
-- ejecutar este script en cada arranque sin duplicar datos.
INSERT OR IGNORE INTO clientes (nombre, email, telefono) VALUES
    ('Ana García',      'ana@example.com',  '+57 300 111 2233'),
    ('Luis Martínez',   'luis@example.com', '+57 301 444 5566'),
    ('Carla Rodríguez', 'carla@example.com','+57 302 777 8899');
