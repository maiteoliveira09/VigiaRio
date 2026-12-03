const jwt = require("jsonwebtoken");

function autenticar(req, res, next) {
    const autorizacion = req.headers.authorization;

    if (!autorizacion || !autorizacion.startsWith("Bearer ")) {
        return res.status(401).json({
            error: true,
            mensaje: "Debes iniciar sesión para acceder",
            detalles: []
        });
    }

    const token = autorizacion.split(" ")[1];

    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET no configurado");
        }

        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({
            error: true,
            mensaje: "Token inválido o vencido",
            detalles: []
        });
    }
}

module.exports = autenticar;
