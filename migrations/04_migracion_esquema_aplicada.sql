USE vigia_rio;

-- 1. Corregir usuarios
ALTER TABLE usuarios
    CHANGE COLUMN password password_hash VARCHAR(255) NOT NULL;

-- 2. Corregir sectores y agregar coordenadas
ALTER TABLE sectores
    CHANGE COLUMN cota_alerta cota_m DECIMAL(7,2) NOT NULL,
    ADD COLUMN latitud DECIMAL(10,7) NULL AFTER cota_m,
    ADD COLUMN longitud DECIMAL(10,7) NULL AFTER latitud;

-- 3. Corregir lecturas del nivel del río
ALTER TABLE lecturas_nivel
    DROP FOREIGN KEY fk_lectura_usuario;

ALTER TABLE lecturas_nivel
    CHANGE COLUMN nivel nivel_m DECIMAL(7,2) NOT NULL,
    CHANGE COLUMN usuario_id registrado_por INT NULL;

ALTER TABLE lecturas_nivel
    ADD CONSTRAINT fk_lectura_usuario
    FOREIGN KEY (registrado_por)
    REFERENCES usuarios(id)
    ON DELETE SET NULL;

-- 4. Corregir reportes
ALTER TABLE reportes
    DROP FOREIGN KEY fk_reporte_usuario;

ALTER TABLE reportes
    CHANGE COLUMN usuario_id vecino_id INT NOT NULL,
    ADD COLUMN foto_url VARCHAR(500) NULL AFTER direccion;

ALTER TABLE reportes
    ADD CONSTRAINT fk_reporte_usuario
    FOREIGN KEY (vecino_id)
    REFERENCES usuarios(id)
    ON DELETE RESTRICT;

-- 5. Agregar dos usuarios por cada rol
-- Contraseña de las cuentas: VigiaRio2026!
INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES
('Administrador 2', 'admin2@vigiar.io', '$2b$10$wB8lprjJJhGTIbp1qdllg./K2zOqbv12mVOxssQpihjUgkihwHgoq', 'admin'),
('Administrador 3', 'admin3@vigiar.io', '$2b$10$wB8lprjJJhGTIbp1qdllg./K2zOqbv12mVOxssQpihjUgkihwHgoq', 'admin'),
('Brigadista 2', 'brigadista2@vigiar.io', '$2b$10$wB8lprjJJhGTIbp1qdllg./K2zOqbv12mVOxssQpihjUgkihwHgoq', 'brigadista'),
('Brigadista 3', 'brigadista3@vigiar.io', '$2b$10$wB8lprjJJhGTIbp1qdllg./K2zOqbv12mVOxssQpihjUgkihwHgoq', 'brigadista'),
('Vecino 2', 'vecino2@vigiar.io', '$2b$10$wB8lprjJJhGTIbp1qdllg./K2zOqbv12mVOxssQpihjUgkihwHgoq', 'vecino'),
('Vecino 3', 'vecino3@vigiar.io', '$2b$10$wB8lprjJJhGTIbp1qdllg./K2zOqbv12mVOxssQpihjUgkihwHgoq', 'vecino');
