# Arquitectura de VigíaRío Iquitos

## Descripción
VigíaRío es una plataforma para monitorear los niveles de los ríos Amazonas, Itaya y Nanay y gestionar incidencias.

## Organización del proyecto
- api: servicio backend y endpoints REST.
- web: interfaz web para los usuarios.
- db: archivos relacionados con la base de datos.
- migrations: migraciones de la base de datos.
- docker-compose.yml: configuración de los servicios Docker.

## Módulos funcionales
- Autenticación y perfiles.
- Gestión de sectores.
- Registro y consulta de lecturas.
- Evaluación y consulta de alertas.
- Registro y seguimiento de reportes.
- Atención de incidencias.
- Estadísticas.
- Administración de usuarios.

## Roles
- admin: administración del sistema.
- brigadista: atención de incidencias.
- vecino: registro y consulta de reportes.

## Regla de alertas
El sistema compara el nivel registrado con la cota del sector mediante la diferencia nivel_m - cota_m.
