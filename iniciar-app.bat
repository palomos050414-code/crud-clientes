@echo off
chcp 65001 >nul
title CRUD Clientes - Lanzador
cd /d "%~dp0"

echo ============================================
echo   CRUD CLIENTES - INICIANDO TODO
echo ============================================
echo.

echo [1/4] Liberando puertos 3000 y 5500 si hay procesos colgados...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5500" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
timeout /t 2 /nobreak >nul

echo [2/4] Iniciando la API (backend) en http://localhost:3000 ...
start "API CRUD Clientes (no cerrar)" cmd /k "cd /d "%~dp0backend" && npm start"

echo [3/4] Iniciando el frontend en http://127.0.0.1:5500 ...
start "Frontend CRUD Clientes (no cerrar)" cmd /k "cd /d "%~dp0" && npx -y serve frontend -l 5500"

echo [4/4] Esperando 5 segundos y abriendo el navegador...
timeout /t 5 /nobreak >nul
start http://127.0.0.1:5500

echo.
echo ============================================
echo   LISTO. Se abrieron 2 ventanas negras:
echo   - "API CRUD Clientes"      (puerto 3000)
echo   - "Frontend CRUD Clientes" (puerto 5500)
echo   DEJALAS ABIERTAS mientras usas la app.
echo   Para apagar todo: cierra esas 2 ventanas.
echo ============================================
pause
