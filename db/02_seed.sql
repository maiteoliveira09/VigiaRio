USE vigia_rio;

-- Tres usuarios: administrador, brigadista y vecino.
-- La contraseña de los tres será: VigiaRio2026!
INSERT INTO usuarios (id, nombre, email, password, rol) VALUES
(1, 'Administrador General', 'admin@vigiar.io', '$2b$10$wB8lprjJJhGTIbp1qdllg./K2zOqbv12mVOxssQpihjUgkihwHgoq', 'admin'),
(2, 'Brigadista Principal', 'brigadista@vigiar.io', '$2b$10$wB8lprjJJhGTIbp1qdllg./K2zOqbv12mVOxssQpihjUgkihwHgoq', 'brigadista'),
(3, 'Vecino de Iquitos', 'vecino@vigiar.io', '$2b$10$wB8lprjJJhGTIbp1qdllg./K2zOqbv12mVOxssQpihjUgkihwHgoq', 'vecino');

-- Diez sectores de los cuatro distritos.
INSERT INTO sectores (id, nombre, distrito, rio, referencia, cota_alerta) VALUES
(1, 'Belén Bajo', 'Belen', 'Amazonas', 'Zona baja de Belén', 116.00),
(2, 'Belén Zona Alta', 'Belen', 'Amazonas', 'Zona alta de Belén', 117.00),
(3, 'Puerto Santa Rosa', 'Belen', 'Amazonas', 'Sector portuario', 116.50),
(4, 'Punchana Centro', 'Punchana', 'Nanay', 'Centro de Punchana', 117.00),
(5, 'Bellavista Nanay', 'Punchana', 'Nanay', 'Ribera del Nanay', 116.50),
(6, 'Moronacocha', 'Iquitos', 'Itaya', 'Zona de Moronacocha', 117.00),
(7, 'Centro de Iquitos', 'Iquitos', 'Itaya', 'Zona céntrica', 118.00),
(8, 'Versalles', 'Iquitos', 'Nanay', 'Zona de Versalles', 117.00),
(9, 'San Juan Centro', 'San Juan', 'Itaya', 'Centro de San Juan', 117.50),
(10, 'Santo Tomás', 'San Juan', 'Nanay', 'Sector Santo Tomás', 116.50);

-- Quince lecturas de ejemplo: cinco por cada río.
INSERT INTO lecturas_nivel (rio, nivel, fecha_hora, usuario_id) VALUES
('Amazonas', 115.80, DATE_SUB(NOW(), INTERVAL 5 HOUR), 2),
('Amazonas', 116.10, DATE_SUB(NOW(), INTERVAL 4 HOUR), 2),
('Amazonas', 116.30, DATE_SUB(NOW(), INTERVAL 3 HOUR), 2),
('Amazonas', 116.60, DATE_SUB(NOW(), INTERVAL 2 HOUR), 2),
('Amazonas', 116.90, NOW(), 2),
('Itaya', 116.20, DATE_SUB(NOW(), INTERVAL 5 HOUR), 2),
('Itaya', 116.40, DATE_SUB(NOW(), INTERVAL 4 HOUR), 2),
('Itaya', 116.70, DATE_SUB(NOW(), INTERVAL 3 HOUR), 2),
('Itaya', 117.00, DATE_SUB(NOW(), INTERVAL 2 HOUR), 2),
('Itaya', 117.20, NOW(), 2),
('Nanay', 115.90, DATE_SUB(NOW(), INTERVAL 5 HOUR), 2),
('Nanay', 116.10, DATE_SUB(NOW(), INTERVAL 4 HOUR), 2),
('Nanay', 116.30, DATE_SUB(NOW(), INTERVAL 3 HOUR), 2),
('Nanay', 116.60, DATE_SUB(NOW(), INTERVAL 2 HOUR), 2),
('Nanay', 116.80, NOW(), 2);

-- Treinta reportes de ejemplo distribuidos entre los sectores.
INSERT INTO reportes
(usuario_id, sector_id, tipo, descripcion, direccion, estado, creado_en)
SELECT
    3,
    MOD(n.numero - 1, 10) + 1,
    CASE MOD(n.numero - 1, 5)
        WHEN 0 THEN 'inundacion'
        WHEN 1 THEN 'vivienda_afectada'
        WHEN 2 THEN 'agua'
        WHEN 3 THEN 'viveres'
        ELSE 'evacuacion'
    END,
    CONCAT('Reporte de prueba número ', n.numero, ' para VigíaRío'),
    CONCAT('Dirección de prueba ', n.numero),
    CASE
        WHEN n.numero <= 10 THEN 'pendiente'
        WHEN n.numero <= 20 THEN 'en_atencion'
        ELSE 'atendido'
    END,
    DATE_SUB(NOW(), INTERVAL n.numero DAY)
FROM (
    SELECT 1 AS numero UNION ALL SELECT 2 UNION ALL SELECT 3
    UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6
    UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9
    UNION ALL SELECT 10 UNION ALL SELECT 11 UNION ALL SELECT 12
    UNION ALL SELECT 13 UNION ALL SELECT 14 UNION ALL SELECT 15
    UNION ALL SELECT 16 UNION ALL SELECT 17 UNION ALL SELECT 18
    UNION ALL SELECT 19 UNION ALL SELECT 20 UNION ALL SELECT 21
    UNION ALL SELECT 22 UNION ALL SELECT 23 UNION ALL SELECT 24
    UNION ALL SELECT 25 UNION ALL SELECT 26 UNION ALL SELECT 27
    UNION ALL SELECT 28 UNION ALL SELECT 29 UNION ALL SELECT 30
) AS n;

-- Registrar la primera atención de los reportes 11 al 30.
INSERT INTO atenciones (reporte_id, brigadista_id, accion, fecha_hora)
SELECT
    id,
    2,
    'Atención de prueba registrada por el brigadista',
    DATE_ADD(creado_en, INTERVAL 30 MINUTE)
FROM reportes
WHERE id BETWEEN 11 AND 30;

