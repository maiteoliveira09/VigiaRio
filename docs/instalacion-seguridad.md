# Guía de instalación y seguridad de VigíaRío

## Requisitos
- Docker Desktop.
- Git.

## Configuración inicial
1. Clonar el repositorio.
2. Copiar .env.example a .env.
3. Configurar MYSQL_ROOT_PASSWORD.
4. Configurar MYSQL_DATABASE.
5. Configurar JWT_SECRET.
6. No compartir ni subir el archivo .env.

## Ejecución
Desde la carpeta raíz ejecutar:

docker compose up --build -d

## Acceso local
- Aplicación web: http://localhost:8080
- API: http://localhost:3000
- Salud de API: http://localhost:3000/api/health

## Seguridad
- No publicar contraseñas ni tokens.
- Mantener las variables secretas en .env.
- Utilizar hashes bcrypt para las contraseñas.
- Proteger las rutas privadas mediante tokens.
- Respetar los permisos de cada rol.

## Detener servicios
docker compose down
