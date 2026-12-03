const pool = require("../config/db");

async function buscarPorEmail(email) {
    const [rows] = await pool.execute(
        `SELECT id, nombre, email, password_hash, rol, activo
         FROM usuarios
         WHERE email = ?
         LIMIT 1`,
        [email]
    );
    return rows[0] || null;
}

async function buscarPorId(id) {
    const [rows] = await pool.execute(
        `SELECT id, nombre, email, rol, activo, creado_en
         FROM usuarios
         WHERE id = ?
         LIMIT 1`,
        [id]
    );
    return rows[0] || null;
}

async function crear({ nombre, email, passwordHash }) {
    const [result] = await pool.execute(
        `INSERT INTO usuarios (nombre, email, password_hash, rol)
         VALUES (?, ?, ?, 'vecino')`,
        [nombre, email, passwordHash]
    );

    return buscarPorId(result.insertId);
}

module.exports = { buscarPorEmail, buscarPorId, crear };
