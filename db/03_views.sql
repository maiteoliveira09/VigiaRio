USE vigia_rio;

CREATE OR REPLACE VIEW v_resumen_sector AS
SELECT
    s.id AS sector_id,
    s.nombre AS sector,
    s.distrito,
    COUNT(DISTINCT r.id) AS total_reportes,
    COUNT(DISTINCT CASE WHEN r.estado = 'pendiente' THEN r.id END) AS pendientes,
    COUNT(DISTINCT CASE WHEN r.estado = 'en_atencion' THEN r.id END) AS en_atencion,
    COUNT(DISTINCT CASE WHEN r.estado = 'atendido' THEN r.id END) AS atendidos,
    COUNT(DISTINCT CASE WHEN a.activa = TRUE THEN a.id END) AS alertas_activas
FROM sectores s
LEFT JOIN reportes r ON r.sector_id = s.id
LEFT JOIN alertas a ON a.sector_id = s.id
GROUP BY s.id, s.nombre, s.distrito;

CREATE OR REPLACE VIEW v_promedio_atencion_tipo AS
SELECT
    r.tipo,
    COUNT(DISTINCT r.id) AS reportes_atendidos,
    ROUND(AVG(TIMESTAMPDIFF(MINUTE, r.creado_en, primera_atencion.fecha_hora)), 2)
        AS promedio_minutos
FROM reportes r
INNER JOIN (
    SELECT reporte_id, MIN(fecha_hora) AS fecha_hora
    FROM atenciones
    GROUP BY reporte_id
) primera_atencion ON primera_atencion.reporte_id = r.id
GROUP BY r.tipo;
