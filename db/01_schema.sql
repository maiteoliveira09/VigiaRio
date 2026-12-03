CREATE DATABASE IF NOT EXISTS vigia_rio
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE vigia_rio;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol ENUM('admin','brigadista','vecino') NOT NULL DEFAULT 'vecino',
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sectores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    distrito ENUM('Iquitos','Belen','Punchana','San Juan') NOT NULL,
    rio ENUM('Amazonas','Itaya','Nanay') NOT NULL,
    referencia VARCHAR(255),
    cota_m DECIMAL(7,2) NOT NULL,
    latitud DECIMAL(10,7) NULL,
    longitud DECIMAL(10,7) NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS lecturas_nivel (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rio ENUM('Amazonas','Itaya','Nanay') NOT NULL,
    nivel_m DECIMAL(7,2) NOT NULL,
    fecha_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    registrado_por INT NULL,
    CONSTRAINT fk_lectura_usuario FOREIGN KEY (registrado_por)
        REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_lecturas_fecha (fecha_hora)
);

CREATE TABLE IF NOT EXISTS alertas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sector_id INT NOT NULL,
    lectura_id INT NOT NULL,
    nivel ENUM('amarilla','naranja','roja') NOT NULL,
    mensaje VARCHAR(255) NOT NULL,
    activa BOOLEAN NOT NULL DEFAULT TRUE,
    creada_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_alerta_sector FOREIGN KEY (sector_id)
        REFERENCES sectores(id) ON DELETE RESTRICT,
    CONSTRAINT fk_alerta_lectura FOREIGN KEY (lectura_id)
        REFERENCES lecturas_nivel(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS reportes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vecino_id INT NOT NULL,
    sector_id INT NOT NULL,
    tipo ENUM('inundacion','vivienda_afectada','agua','viveres','evacuacion') NOT NULL,
    descripcion TEXT NOT NULL,
    direccion VARCHAR(255) NOT NULL,
    foto_url VARCHAR(500) NULL,
    estado ENUM('pendiente','en_atencion','atendido') NOT NULL DEFAULT 'pendiente',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_reporte_usuario FOREIGN KEY (vecino_id)
        REFERENCES usuarios(id) ON DELETE RESTRICT,
    CONSTRAINT fk_reporte_sector FOREIGN KEY (sector_id)
        REFERENCES sectores(id) ON DELETE RESTRICT,
    INDEX idx_reportes_estado (estado),
    INDEX idx_reportes_sector (sector_id)
);

CREATE TABLE IF NOT EXISTS atenciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reporte_id INT NOT NULL,
    brigadista_id INT NOT NULL,
    accion TEXT NOT NULL,
    fecha_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_atencion_reporte FOREIGN KEY (reporte_id)
        REFERENCES reportes(id) ON DELETE RESTRICT,
    CONSTRAINT fk_atencion_brigadista FOREIGN KEY (brigadista_id)
        REFERENCES usuarios(id) ON DELETE RESTRICT
);
