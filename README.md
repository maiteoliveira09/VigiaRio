# 🌊 VigíaRío Iquitos

### Plataforma de monitoreo de niveles de los ríos y gestión de incidencias

VigíaRío Iquitos es una plataforma Full Stack orientada al monitoreo de los niveles de los ríos Amazonas, Itaya y Nanay, y a la gestión de incidencias relacionadas con posibles situaciones de riesgo.

El sistema permite organizar la información de los sectores monitoreados, registrar lecturas del nivel del río, consultar alertas y gestionar reportes mediante una aplicación web conectada a una API REST y una base de datos MySQL.

---

## 📌 Índice

1. Descripción del proyecto
2. Objetivos
3. Tecnologías utilizadas
4. Arquitectura general
5. Estructura del repositorio
6. Funcionalidades principales
7. Roles de usuario
8. Regla de generación de alertas
9. API y endpoints
10. Base de datos
11. Instalación y ejecución
12. Configuración de variables de entorno
13. Pruebas del sistema
14. Seguridad
15. Solución de problemas
16. Control de versiones

---

## 1. Descripción del proyecto

VigíaRío busca facilitar el seguimiento de las condiciones de los ríos de la ciudad de Iquitos mediante una plataforma centralizada.

La aplicación integra información de monitoreo y herramientas para registrar y consultar incidencias. De esta manera, los usuarios pueden acceder a información organizada y los responsables del sistema pueden realizar el seguimiento de los reportes y las alertas.

El proyecto está organizado en tres componentes principales:

- **Frontend:** interfaz web para interactuar con el sistema.
- **Backend:** API REST que procesa las solicitudes y aplica las reglas del sistema.
- **Base de datos:** almacenamiento de usuarios, sectores, lecturas, alertas y reportes.

## 2. Objetivos

### Objetivo general

Desarrollar una plataforma web para el monitoreo de niveles de los ríos y la gestión de incidencias en Iquitos.

### Objetivos específicos

- Organizar la información de los sectores de monitoreo.
- Registrar y consultar lecturas del nivel del río.
- Identificar condiciones de alerta mediante reglas de evaluación.
- Facilitar el registro y seguimiento de reportes.
- Administrar el acceso de usuarios según sus roles.
- Centralizar la información mediante una API y una base de datos.
- Facilitar la instalación y ejecución mediante Docker.

## 3. Tecnologías utilizadas

| Tecnología | Utilización |
|---|---|
| JavaScript | Desarrollo de la aplicación |
| Node.js | Entorno de ejecución del backend |
| Express | Construcción de la API REST |
| React | Desarrollo de la interfaz web |
| MySQL | Gestión de la base de datos |
| Docker | Contenedores de los servicios |
| Docker Compose | Orquestación de los servicios |
| Git | Control de versiones |
| GitHub | Repositorio y colaboración |
| Postman | Pruebas manuales de API |

## 4. Arquitectura general

El proyecto utiliza una arquitectura Full Stack con separación entre la interfaz, los servicios del servidor y el almacenamiento de información.

### Frontend

Es la parte visual del sistema. Permite al usuario interactuar con las funcionalidades disponibles y realizar solicitudes al backend.

### Backend

Es responsable de recibir las solicitudes, validar el acceso, procesar las operaciones y comunicarse con la base de datos.

### Base de datos

Almacena la información necesaria para el funcionamiento de la plataforma, incluyendo usuarios, sectores, lecturas, reportes y alertas.

### Comunicación

El frontend consume los servicios del backend mediante solicitudes HTTP a los endpoints de la API REST.

## 5. Estructura del repositorio

```text
VigiaRio/
├── api/
│   ├── docs/
│   │   └── VigiaRio.postman_collection.json
│   ├── src/
│   ├── Dockerfile
│   └── package.json
│
├── web/
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   └── package.json
│
├── db/
│   ├── 01_schema.sql
│   ├── 02_seed.sql
│   ├── 03_views.sql
│   └── DER.md
│
├── docs/
│   ├── arquitectura-vigiario.md
│   └── instalacion-seguridad.md
│
├── evidencias/
│   └── resultado-pruebas.txt
│
├── migrations/
├── tests/
│   └── smoke-api.ps1
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## 6. Funcionalidades principales

### 6.1 Autenticación

- Registro de usuarios.
- Inicio de sesión.
- Consulta del perfil autenticado.
- Acceso mediante token.

### 6.2 Gestión de sectores

- Consulta de sectores.
- Registro de sectores.
- Actualización de información.
- Eliminación de registros.

### 6.3 Lecturas del nivel del río

- Registro de nuevas lecturas.
- Consulta de mediciones.
- Filtrado por río.
- Consulta por rango de fechas.

### 6.4 Alertas

- Consulta de alertas.
- Filtrado de alertas activas.
- Clasificación según los niveles establecidos.
- Acceso protegido mediante autenticación.

### 6.5 Reportes e incidencias

- Registro de reportes.
- Consulta de reportes.
- Actualización del estado de un reporte.
- Consulta de las atenciones asociadas.

### 6.6 Estadísticas

Consulta de información resumida para facilitar el seguimiento de los datos registrados.

### 6.7 Administración de usuarios

Consulta y actualización de información de usuarios mediante los servicios disponibles y sus respectivos permisos.

## 7. Roles de usuario

El sistema contempla los siguientes roles:

| Rol | Descripción |
|---|---|
| admin | Administración del sistema y sus funcionalidades autorizadas |
| brigadista | Acceso a las funcionalidades correspondientes a la atención y seguimiento |
| vecino | Acceso a las funcionalidades habilitadas para los usuarios |

El acceso a las operaciones se controla mediante autenticación y permisos por rol.

## 8. Regla de generación de alertas

La API evalúa la diferencia entre el nivel registrado y la cota correspondiente al sector.

**Fórmula:**

`diferencia = nivel_m - cota_m`

Los umbrales definidos son:

| Condición | Clasificación |
|---|---|
| Diferencia mayor o igual a 0 | Roja |
| Diferencia mayor o igual a -0.50 y menor que 0 | Naranja |
| Diferencia mayor o igual a -1.00 y menor que -0.50 | Amarilla |
| Diferencia menor que -1.00 | Sin alerta |

El procesamiento de la lectura y las alertas se realiza mediante una transacción para mantener la consistencia de la información.

## 9. API y endpoints

La API utiliza rutas HTTP para permitir la comunicación entre el frontend y el backend.

**Dirección local de la API:**

`http://localhost:3000`

### Autenticación

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/auth/registro` | Registrar usuario |
| POST | `/api/auth/login` | Iniciar sesión |
| GET | `/api/auth/perfil` | Consultar perfil |

### Sectores

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/sectores` | Consultar sectores |
| POST | `/api/sectores` | Registrar sector |
| PUT | `/api/sectores` | Actualizar sector |
| DELETE | `/api/sectores` | Eliminar sector |

### Lecturas

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/lecturas` | Registrar lectura |
| GET | `/api/lecturas?rio=&desde=&hasta=` | Consultar lecturas con filtros |

### Alertas

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/alertas?activa=true` | Consultar alertas activas |

### Reportes

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/reportes` | Registrar reporte |
| GET | `/api/reportes` | Consultar reportes |
| PATCH | `/api/reportes/:id/estado` | Actualizar estado |
| GET | `/api/reportes/:id/atenciones` | Consultar atenciones |

### Estadísticas y usuarios

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/estadisticas` | Consultar estadísticas |
| GET | `/api/usuarios` | Consultar usuarios |
| PATCH | `/api/usuarios` | Actualizar usuarios |

**Autenticación de solicitudes:** las rutas protegidas utilizan el encabezado:

`Authorization: Bearer <token>`

Las rutas de registro, inicio de sesión y salud están exceptuadas de esta regla, según la configuración de la API.

## 10. Base de datos

VigíaRío utiliza MySQL para almacenar y organizar la información del sistema.

### Entidades principales

- **usuarios:** información de las cuentas y sus roles.
- **sectores:** sectores de monitoreo y sus datos de ubicación.
- **lecturas_nivel:** mediciones registradas del nivel del río.
- **reportes:** incidencias registradas.
- **alertas:** información de las alertas generadas.

### Scripts SQL

| Archivo | Descripción |
|---|---|
| `db/01_schema.sql` | Definición de la estructura |
| `db/02_seed.sql` | Datos iniciales |
| `db/03_views.sql` | Vistas para consultas |
| `db/DER.md` | Diagrama entidad-relación |

Los scripts permiten organizar la creación y preparación de la base de datos.

## 11. Instalación y ejecución

### Requisitos previos

- Git.
- Docker Desktop.
- Docker Compose.
- Navegador web.

### Paso 1. Clonar el repositorio

```bash
git clone https://github.com/maiteoliveira09/VigiaRio.git
```

### Paso 2. Ingresar a la carpeta

```bash
cd VigiaRio
```

### Paso 3. Configurar las variables de entorno

En PowerShell:

```powershell
Copy-Item .env.example .env
```

Completar los valores necesarios en el archivo `.env`, especialmente:

- `MYSQL_ROOT_PASSWORD`
- `MYSQL_DATABASE`
- `JWT_SECRET`

Utilizar valores propios y seguros. No publicar el archivo `.env`.

### Paso 4. Construir e iniciar los servicios

```bash
docker compose up --build -d
```

### Paso 5. Consultar los servicios

```bash
docker compose ps
```

### Paso 6. Acceder a la aplicación

| Servicio | Dirección |
|---|---|
| Aplicación web | http://localhost:8080 |
| API | http://localhost:3000 |

### Detener los servicios

```bash
docker compose down
```

Para consultar los registros:

```bash
docker compose logs
```

## 12. Configuración de variables de entorno

Las variables de entorno permiten configurar los servicios sin incluir credenciales directamente en el código.

Se deben configurar los datos de conexión a MySQL y la clave secreta utilizada para la autenticación.

El archivo `.env.example` sirve como referencia para preparar la configuración local.

**Importante:** el archivo `.env` contiene información sensible y no debe subirse al repositorio.

## 13. Pruebas del sistema

El proyecto incluye pruebas automatizadas para comprobar el funcionamiento de los principales servicios de la API.

### Ejecutar las pruebas

Con Docker y la API en funcionamiento, ingresar a la carpeta `api`:

```powershell
cd api
npm test
```

### Comprobaciones realizadas

- Disponibilidad de la API.
- Acceso no autenticado a alertas bloqueado.
- Inicio de sesión.
- Consulta de sectores.
- Consulta de lecturas.
- Consulta de alertas.
- Consulta de reportes.
- Consulta de estadísticas.
- Consulta de usuarios.

El resultado registrado se encuentra en:

`evidencias/resultado-pruebas.txt`

### Pruebas manuales con Postman

El repositorio incluye la colección:

`api/docs/VigiaRio.postman_collection.json`

Para utilizarla:

1. Abrir Postman.
2. Seleccionar Import.
3. Elegir el archivo de la colección.
4. Importar las solicitudes.
5. Ejecutar las solicitudes disponibles.
6. Utilizar el token de autenticación cuando corresponda.

## 14. Seguridad

El proyecto incorpora medidas para proteger el acceso y la información:

- Autenticación mediante tokens.
- Contraseñas almacenadas mediante hashes bcrypt.
- Control de acceso mediante roles.
- Protección de rutas privadas.
- Uso de variables de entorno para información sensible.
- Restricción del acceso a las alertas mediante autenticación.

Se recomienda mantener actualizadas las dependencias y evitar publicar credenciales, contraseñas o tokens.

## 15. Solución de problemas

### Docker no inicia

- Abrir Docker Desktop.
- Comprobar que Docker esté funcionando.
- Consultar los servicios con `docker compose ps`.

### La API no responde

- Comprobar que el contenedor de la API esté activo.
- Revisar la conexión con MySQL.
- Consultar los registros con `docker compose logs api`.

### Error de autenticación

- Verificar las credenciales.
- Comprobar que el token sea válido.
- Enviar el token mediante `Authorization: Bearer`.

### La aplicación web no carga

- Comprobar que el servicio web esté activo.
- Verificar la dirección de conexión con la API.
- Consultar los registros del servicio web.

## 16. Control de versiones

El proyecto utiliza Git y GitHub para administrar el código fuente y registrar los cambios.

**Repositorio:**

https://github.com/maiteoliveira09/VigiaRio

**Rama principal:** `main`

**Versión:** `1.0.0`

**Etiqueta:** `v1.0.0`

Los cambios se registran mediante commits con mensajes descriptivos. Las Pull Requests y revisiones deben representar contribuciones reales de los integrantes del equipo.

---

## 📄 Documentación adicional

- [Arquitectura del proyecto](docs/arquitectura-vigiario.md)
- [Instalación y seguridad](docs/instalacion-seguridad.md)
- [Diagrama de base de datos](db/DER.md)
- [Colección Postman](api/docs/VigiaRio.postman_collection.json)
- [Evidencia de pruebas](evidencias/resultado-pruebas.txt)

---

**VigíaRío Iquitos — Plataforma de monitoreo y gestión de incidencias.**
