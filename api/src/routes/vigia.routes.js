const express = require("express");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2/promise");

const router = express.Router();

const dbModule = require("../config/db");
const pool = dbModule;

const auth = (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.substring(7) : null;

    if (!token) {
      return res.status(401).json({ error: true, mensaje: "Token requerido", detalles: [] });
    }

    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: true, mensaje: "Token inválido o vencido", detalles: [] });
  }
};

const roles = (...permitidos) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: true, mensaje: "No autenticado", detalles: [] });
  if (!permitidos.includes(req.user.rol)) return res.status(403).json({ error: true, mensaje: "Acceso denegado", detalles: [] });
  next();
};

const error = (res, e) => {
  console.error(e);
  return res.status(500).json({
    error: true,
    mensaje: "No se pudo completar la operación",
    detalles: []
  });
};

const paginacion = (req) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  return { page, limit, offset: (page - 1) * limit };
};

// SECTORES
router.get("/sectores", auth, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM sectores ORDER BY nombre"
    );
    res.json(rows);
  } catch (e) { error(res, e); }
});

router.post("/sectores", auth, roles("admin"), async (req, res) => {
  try {
    const { nombre, distrito, rio, cota_m, latitud, longitud, referencia } = req.body;
    if (!nombre || !distrito || !rio || cota_m === undefined) {
      return res.status(422).json({ error: true, mensaje: "Completa nombre, distrito, río y cota", detalles: [] });
    }

    const [r] = await pool.execute(
      "INSERT INTO sectores(nombre,distrito,rio,cota_m,latitud,longitud,referencia,activo) VALUES(?,?,?,?,?,?,?,1)",
      [nombre, distrito, rio, cota_m, latitud ?? null, longitud ?? null, referencia ?? null]
    );
    res.status(201).json({ id: r.insertId, mensaje: "Sector registrado" });
  } catch (e) { error(res, e); }
});

router.put("/sectores/:id", auth, roles("admin"), async (req, res) => {
  try {
    const { nombre, distrito, rio, cota_m, latitud, longitud, referencia, activo } = req.body;
    const [r] = await pool.execute(
      "UPDATE sectores SET nombre=?, distrito=?, rio=?, cota_m=?, latitud=?, longitud=?, referencia=?, activo=? WHERE id=?",
      [nombre, distrito, rio, cota_m, latitud ?? null, longitud ?? null, referencia ?? null, activo ?? 1, req.params.id]
    );
    if (!r.affectedRows) return res.status(404).json({ error: true, mensaje: "Sector no encontrado", detalles: [] });
    res.json({ mensaje: "Sector actualizado" });
  } catch (e) { error(res, e); }
});

router.delete("/sectores/:id", auth, roles("admin"), async (req, res) => {
  try {
    const [r] = await pool.execute("UPDATE sectores SET activo=0 WHERE id=?", [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ error: true, mensaje: "Sector no encontrado", detalles: [] });
    res.json({ mensaje: "Sector desactivado" });
  } catch (e) { error(res, e); }
});

// LECTURAS Y ALERTAS: una transacción por lectura
router.post("/lecturas", auth, roles("admin", "brigadista"), async (req, res) => {
  const { rio, nivel_m } = req.body;
  if (!rio || !Number.isFinite(Number(nivel_m)) || Number(nivel_m) < 0) {
    return res.status(422).json({ error: true, mensaje: "Río y nivel válido son obligatorios", detalles: [] });
  }

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [lectura] = await conn.execute(
      "INSERT INTO lecturas_nivel(rio,nivel_m,fecha_hora,registrado_por) VALUES(?,?,NOW(),?)",
      [rio, Number(nivel_m), req.user.id]
    );

    const [sectores] = await conn.execute(
      "SELECT id,nombre,cota_m FROM sectores WHERE rio=? AND activo=1 FOR UPDATE",
      [rio]
    );

    for (const s of sectores) {
      const diferencia = Number(nivel_m) - Number(s.cota_m);
      let nivel = null;

      if (diferencia >= 0) nivel = "roja";
      else if (diferencia >= -0.50) nivel = "naranja";
      else if (diferencia >= -1) nivel = "amarilla";

      await conn.execute(
        "UPDATE alertas SET activa=0 WHERE sector_id=? AND activa=1",
        [s.id]
      );

      if (nivel) {
        await conn.execute(
          "INSERT INTO alertas(sector_id,lectura_id,nivel,mensaje,activa,creada_en) VALUES(?,?,?,?,1,NOW())",
          [s.id, lectura.insertId, nivel, `Nivel del río ${rio}: ${nivel} en ${s.nombre}`]
        );
      }
    }

    await conn.commit();
    res.status(201).json({
      mensaje: "Lectura registrada y alertas actualizadas",
      lectura_id: lectura.insertId,
      sectores_evaluados: sectores.length
    });
  } catch (e) {
    if (conn) await conn.rollback();
    error(res, e);
  } finally {
    if (conn) conn.release();
  }
});

router.get("/lecturas", auth, async (req, res) => {
  try {
    let sql = "SELECT * FROM lecturas_nivel WHERE 1=1";
    const params = [];
    if (req.query.rio) { sql += " AND rio=?"; params.push(req.query.rio); }
    if (req.query.desde) { sql += " AND fecha_hora>=?"; params.push(req.query.desde); }
    if (req.query.hasta) { sql += " AND fecha_hora<=?"; params.push(req.query.hasta); }
    sql += " ORDER BY fecha_hora DESC";
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (e) { error(res, e); }
});

router.get("/alertas", auth, async (req, res) => {
  try {
    const activa = req.query.activa === "false" ? 0 : 1;
    const [rows] = await pool.execute(
      `SELECT a.*,s.nombre AS sector,s.distrito,s.rio,l.nivel_m,l.fecha_hora
       FROM alertas a
       JOIN sectores s ON s.id=a.sector_id
       JOIN lecturas_nivel l ON l.id=a.lectura_id
       WHERE a.activa=? ORDER BY a.creada_en DESC`,
      [activa]
    );
    res.json(rows);
  } catch (e) { error(res, e); }
});

// REPORTES
router.post("/reportes", auth, roles("vecino", "admin"), async (req, res) => {
  try {
    const { sector_id, tipo, descripcion, direccion, foto_url } = req.body;
    if (!sector_id || !tipo || !descripcion) {
      return res.status(422).json({ error: true, mensaje: "Sector, tipo y descripción son obligatorios", detalles: [] });
    }

    const [r] = await pool.execute(
      "INSERT INTO reportes(vecino_id,sector_id,tipo,descripcion,direccion,foto_url,estado,creado_en,actualizado_en) VALUES(?,?,?,?,?,?,'pendiente',NOW(),NOW())",
      [req.user.id, sector_id, tipo, descripcion, direccion ?? null, foto_url ?? null]
    );
    res.status(201).json({ id: r.insertId, mensaje: "Reporte registrado" });
  } catch (e) { error(res, e); }
});

router.get("/reportes", auth, async (req, res) => {
  try {
    const { page, limit, offset } = paginacion(req);
    let where = " WHERE 1=1";
    const params = [];

    if (req.user.rol === "vecino") {
      where += " AND r.vecino_id=?";
      params.push(req.user.id);
    }
    if (req.query.estado) { where += " AND r.estado=?"; params.push(req.query.estado); }
    if (req.query.tipo) { where += " AND r.tipo=?"; params.push(req.query.tipo); }
    if (req.query.sector) { where += " AND r.sector_id=?"; params.push(req.query.sector); }

    const [count] = await pool.execute(
      `SELECT COUNT(*) total FROM reportes r ${where}`, params
    );

    const [rows] = await pool.execute(
      `SELECT r.*,s.nombre AS sector,s.distrito,u.nombre AS vecino
       FROM reportes r
       JOIN sectores s ON s.id=r.sector_id
       JOIN usuarios u ON u.id=r.vecino_id
       ${where} ORDER BY r.creado_en DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({ datos: rows, pagina: page, limite: limit, total: count[0].total });
  } catch (e) { error(res, e); }
});

// CAMBIO DE ESTADO + ATENCIÓN EN UNA TRANSACCIÓN
router.patch("/reportes/:id/estado", auth, roles("brigadista", "admin"), async (req, res) => {
  const { estado, accion } = req.body;
  if (!["en_atencion", "atendido"].includes(estado) || !accion) {
    return res.status(422).json({ error: true, mensaje: "Estado y descripción de atención son obligatorios", detalles: [] });
  }

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      "SELECT estado FROM reportes WHERE id=? FOR UPDATE",
      [req.params.id]
    );

    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ error: true, mensaje: "Reporte no encontrado", detalles: [] });
    }

    const actual = rows[0].estado;
    const valido = (actual === "pendiente" && estado === "en_atencion") ||
                   (actual === "en_atencion" && estado === "atendido");

    if (!valido) {
      await conn.rollback();
      return res.status(422).json({ error: true, mensaje: "Transición de estado no permitida", detalles: [] });
    }

    await conn.execute(
      "UPDATE reportes SET estado=?,actualizado_en=NOW() WHERE id=?",
      [estado, req.params.id]
    );

    await conn.execute(
      "INSERT INTO atenciones(reporte_id,brigadista_id,accion,fecha_hora) VALUES(?,?,?,NOW())",
      [req.params.id, req.user.id, accion]
    );

    await conn.commit();
    res.json({ mensaje: "Estado y atención registrados correctamente" });
  } catch (e) {
    if (conn) await conn.rollback();
    error(res, e);
  } finally {
    if (conn) conn.release();
  }
});

router.get("/reportes/:id/atenciones", auth, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT a.*,u.nombre AS brigadista
       FROM atenciones a JOIN usuarios u ON u.id=a.brigadista_id
       WHERE a.reporte_id=? ORDER BY a.fecha_hora`,
      [req.params.id]
    );
    res.json(rows);
  } catch (e) { error(res, e); }
});

// ESTADÍSTICAS
router.get("/estadisticas", auth, roles("admin", "brigadista"), async (req, res) => {
  try {
    const [resumen] = await pool.execute(
      `SELECT
       (SELECT COUNT(*) FROM alertas WHERE activa=1) alertas_activas,
       (SELECT COUNT(*) FROM reportes WHERE estado='pendiente') pendientes,
       (SELECT COUNT(*) FROM reportes WHERE estado='en_atencion') en_atencion,
       (SELECT COUNT(*) FROM reportes WHERE estado='atendido') atendidos,
       (SELECT COUNT(*) FROM reportes WHERE DATE(creado_en)=CURDATE()) reportes_hoy`
    );

    const [sectores] = await pool.execute(
      `SELECT s.id,s.nombre,s.distrito,s.rio,
       COUNT(r.id) total_reportes,
       SUM(CASE WHEN r.estado='pendiente' THEN 1 ELSE 0 END) pendientes
       FROM sectores s LEFT JOIN reportes r ON r.sector_id=s.id
       WHERE s.activo=1 GROUP BY s.id ORDER BY pendientes DESC`
    );

    const [lecturas] = await pool.execute(
      "SELECT rio,nivel_m,fecha_hora FROM lecturas_nivel ORDER BY fecha_hora DESC LIMIT 45"
    );

    const [tipos] = await pool.execute(
      "SELECT tipo,estado,COUNT(*) total FROM reportes GROUP BY tipo,estado"
    );

    const [promedios] = await pool.execute(
      "SELECT * FROM v_promedio_atencion_tipo"
    );

    res.json({
      resumen: resumen[0],
      sectores,
      lecturas,
      reportes_por_tipo_estado: tipos,
      promedios_atencion: promedios
    });
  } catch (e) { error(res, e); }
});

// USUARIOS
router.get("/usuarios", auth, roles("admin"), async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id,nombre,email,rol,activo,creado_en FROM usuarios ORDER BY nombre"
    );
    res.json(rows);
  } catch (e) { error(res, e); }
});

router.patch("/usuarios/:id", auth, roles("admin"), async (req, res) => {
  try {
    const { rol, activo } = req.body;
    if (rol && !["admin", "brigadista", "vecino"].includes(rol)) {
      return res.status(422).json({ error: true, mensaje: "Rol no válido", detalles: [] });
    }

    const [actual] = await pool.execute("SELECT id FROM usuarios WHERE id=?", [req.params.id]);
    if (!actual.length) return res.status(404).json({ error: true, mensaje: "Usuario no encontrado", detalles: [] });

    if (rol && activo !== undefined) {
      await pool.execute("UPDATE usuarios SET rol=?,activo=? WHERE id=?", [rol, activo ? 1 : 0, req.params.id]);
    } else if (rol) {
      await pool.execute("UPDATE usuarios SET rol=? WHERE id=?", [rol, req.params.id]);
    } else if (activo !== undefined) {
      await pool.execute("UPDATE usuarios SET activo=? WHERE id=?", [activo ? 1 : 0, req.params.id]);
    } else {
      return res.status(422).json({ error: true, mensaje: "Indica rol o estado activo", detalles: [] });
    }

    res.json({ mensaje: "Usuario actualizado" });
  } catch (e) { error(res, e); }
});

module.exports = router;


