const authService = require("../services/auth.service");

async function registrar(req, res) {
    const usuario = await authService.registrar(req.body);

    res.status(201).json({
        error: false,
        mensaje: "Usuario registrado correctamente",
        datos: usuario
    });
}

async function iniciarSesion(req, res) {
    const resultado = await authService.iniciarSesion(req.body);

    res.json({
        error: false,
        mensaje: "Inicio de sesión correcto",
        datos: resultado
    });
}

async function perfil(req, res) {
    const usuario = await authService.obtenerPerfil(req.usuario.id);

    res.json({
        error: false,
        mensaje: "Perfil obtenido correctamente",
        datos: usuario
    });
}

module.exports = { registrar, iniciarSesion, perfil };
