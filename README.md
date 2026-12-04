# VigíaRío Iquitos

Plataforma de monitoreo de niveles de los ríos Amazonas, Itaya y Nanay y atención de incidencias.

## Requisitos
Docker Desktop y Git.

## Configuración
1. Copiar `.env.example` a `.env`.
2. Completar `MYSQL_ROOT_PASSWORD`, `MYSQL_DATABASE` y `JWT_SECRET`.
3. Ejecutar `docker compose up --build -d`.
4. Abrir http://localhost:8080. API: http://localhost:3000.

## API
- POST `/api/auth/registro`
- POST `/api/auth/login`
- GET `/api/auth/perfil`
- GET/POST/PUT/DELETE `/api/sectores`
- POST `/api/lecturas`; GET `/api/lecturas?rio=&desde=&hasta=`
- GET `/api/alertas?activa=true`
- POST/GET `/api/reportes`
- PATCH `/api/reportes/:id/estado`
- GET `/api/reportes/:id/atenciones`
- GET `/api/estadisticas`
- GET/PATCH `/api/usuarios`

Todas las rutas salvo registro/login y health requieren `Authorization: Bearer <token>`.
Roles: `admin`, `brigadista`, `vecino`.

## Regla de alertas
La API compara `nivel_m - cota_m` por sector del río. Roja >= 0; naranja >= -0.50; amarilla >= -1.00; sin alerta por debajo de -1. La lectura y las alertas se procesan en una transacción.

## Importante
Los usuarios semilla deben tener hashes bcrypt válidos. No se deben publicar `.env`, contraseñas ni tokens. Los PR y revisiones de Git deben corresponder a trabajo real del equipo.

## Ejecución de pruebas de API

Con Docker y la API en funcionamiento, ejecutar desde la carpeta `api`:

```powershell
npm test
```

Las pruebas comprueban:
- Disponibilidad de la API.
- Rechazo del acceso a alertas sin autenticación.
- Inicio de sesión.
- Consulta de sectores y lecturas.
- Consulta de alertas y reportes.
- Estadísticas y usuarios.

El resultado se registra en `evidencias/resultado-pruebas.txt`.

## Pruebas de API con Postman

El proyecto incluye una colección de solicitudes para probar los servicios de VigíaRío.

**Ubicación de la colección:**

`api/docs/VigiaRio.postman_collection.json`

### Cómo importar la colección

1. Abrir Postman.
2. Seleccionar la opción Import.
3. Buscar el archivo `api/docs/VigiaRio.postman_collection.json`.
4. Confirmar la importación.
5. Ejecutar las solicitudes disponibles.

### Recomendaciones

- Iniciar los servicios del proyecto antes de realizar las solicitudes.
- Utilizar el inicio de sesión para obtener el token de autenticación.
- Enviar el token mediante el encabezado `Authorization: Bearer`.
- Comprobar las respuestas de la API y los códigos HTTP.
- No compartir contraseñas ni tokens de acceso.

La colección permite realizar pruebas manuales de los servicios disponibles sin modificar el código fuente.

## Modelo de base de datos

VigíaRío utiliza MySQL para almacenar la información del monitoreo y la gestión de reportes.

### Estructura principal

- **usuarios:** almacena las cuentas de acceso y sus roles.
- **sectores:** registra los sectores de monitoreo y su ubicación.
- **lecturas_nivel:** almacena las mediciones del nivel del río.
- **reportes:** registra las incidencias comunicadas por los usuarios.
- **alertas:** almacena las alertas generadas por el sistema.

### Relaciones

- Un sector puede tener muchas lecturas del nivel del río.
- Un sector puede tener muchos reportes.
- Los usuarios pueden registrar reportes.
- Las alertas se relacionan con la información de monitoreo.

### Archivos SQL

Los scripts de la base de datos se encuentran en la carpeta `db`:

- `01_schema.sql`: creación de la estructura de la base de datos.
- `02_seed.sql`: inserción de datos iniciales.
- `03_views.sql`: creación de vistas para consultas y reportes.

El diagrama de relaciones se encuentra en `db/DER.md`.

## Módulos y servicios de la API

La API de VigíaRío organiza sus funcionalidades para facilitar la consulta y administración de la información.

### Servicios disponibles

| Módulo | Funcionalidad |
|---|---|
| Salud | Verificar la disponibilidad de la API |
| Autenticación | Inicio de sesión y acceso mediante token |
| Sectores | Consultar los sectores registrados |
| Lecturas | Consultar mediciones del nivel del río |
| Alertas | Consultar alertas con acceso autenticado |
| Reportes | Consultar reportes registrados |
| Estadísticas | Consultar información resumida |
| Usuarios | Consultar usuarios del sistema |

### Seguridad

- Las rutas protegidas requieren autenticación.
- El token se envía mediante `Authorization: Bearer`.
- El acceso a las funcionalidades debe respetar los permisos definidos por roles.
- Las credenciales y los secretos se configuran mediante variables de entorno.

## Solución de problemas frecuentes

### Docker no inicia
- Verificar que Docker Desktop esté abierto.
- Comprobar que los contenedores estén disponibles.
- Revisar los mensajes de error de Docker Compose.

### La API no responde
- Verificar que el servicio API esté iniciado.
- Comprobar la conexión con la base de datos.
- Revisar las variables de entorno y los registros del servicio.

### Error de autenticación
- Comprobar que las credenciales sean correctas.
- Verificar que el token enviado no haya expirado.
- Utilizar el encabezado `Authorization: Bearer` en las rutas protegidas.

### El frontend no carga
- Comprobar que el servicio web esté iniciado.
- Revisar la configuración de conexión con la API.
- Consultar los registros del contenedor web.

### Recomendación
Consultar los registros de Docker Compose para identificar el servicio que presenta el problema. No publicar archivos `.env`, contraseñas ni tokens.

## Configuración de variables de entorno

La configuración de VigíaRío utiliza variables de entorno para separar los parámetros de ejecución del código fuente.

### Consideraciones

- Configurar las credenciales de MySQL mediante variables de entorno.
- Definir la clave secreta utilizada para firmar los tokens.
- Configurar los puertos y direcciones de los servicios.
- Mantener los valores sensibles fuera del repositorio.
- Utilizar `.env.example` como referencia de configuración cuando esté disponible.

### Seguridad

No subir archivos `.env` a GitHub. No compartir claves secretas, contraseñas ni tokens. Antes de publicar cambios, comprobar que los archivos sensibles estén excluidos mediante `.gitignore`.

## Organización del proyecto

El repositorio VigíaRío utiliza una estructura organizada por componentes:

- `api/`: aplicación backend y servicios REST.
- `web/`: aplicación frontend.
- `db/`: scripts SQL y modelo de datos.
- `docs/`: documentación técnica y arquitectura.
- `tests/`: pruebas automatizadas.
- `evidencias/`: resultados de las pruebas realizadas.
- `migrations/`: scripts de migración de la base de datos.
- `docker-compose.yml`: configuración de los servicios Docker.

Esta organización facilita el mantenimiento y la separación de responsabilidades del proyecto.

## Versión del proyecto

**Proyecto:** VigíaRío Iquitos

**Versión:** 1.0.0

Esta versión reúne la aplicación web, la API REST, la base de datos MySQL, la configuración Docker y la documentación técnica del sistema.

### Control de versiones

El código fuente se administra mediante Git y GitHub. Los cambios se registran mediante commits con mensajes descriptivos y convencionales.

La versión estable del proyecto se identifica mediante la etiqueta Git `v1.0.0`, cuando esta se encuentre creada en el repositorio.
