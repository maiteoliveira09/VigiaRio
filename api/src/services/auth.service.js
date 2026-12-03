const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const usuarios = require("../repositories/usuario.repository");

function crearError(mensaje, status = 400) {
    const error = new Error(mensaje);
    error.status = status;
    return error;
}

function obtenerSecreto() {
    if (!process.env.JWT_SECRET) {
        throw crearError("Falta configurar JWT_SECRET en el entorno", 500);
    }
    return process.env.JWT_SECRET;
}

async function registrar({ nombre, email, password }) {
    const existente = await usuarios.buscarPorEmail(email);

    if (existente) {
        throw crearError("Este correo electrónico ya está registrado", 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    try {
        return await usuarios.crear({ nombre, email, passwordHash });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            throw crearError("Este correo electrónico ya está registrado", 409);
        }
        throw error;
    }
}

async function iniciarSesion({ email, password }) {
    const usuario = await usuarios.buscarPorEmail(email);

    if (!usuario || !usuario.activo) {
        throw crearError("Correo o contraseña incorrectos", 401);
    }

    const coincide = await bcrypt.compare(password, usuario.password_hash);

    if (!coincide) {
        throw crearError("Correo o contraseña incorrectos", 401);
    }

    const secreto = obtenerSecreto();

    const token = jwt.sign(
        {
            id: usuario.id,
            rol: usuario.rol
        },
        secreto,
        { expiresIn: "2h" }
    );

    return {
        token,
        usuario: {
            id: usuario.id,
            nombre: usuario.nombre,
            email: usuario.email,
            rol: usuario.rol
        }
    };
}

async function obtenerPerfil(id) {
    const usuario = await usuarios.buscarPorId(id);

    if (!usuario || !usuario.activo) {
        throw crearError("Usuario no encontrado o inactivo", 404);
    }

    return usuario;
}

module.exports = { registrar, iniciarSesion, obtenerPerfil };
