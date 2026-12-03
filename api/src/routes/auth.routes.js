const express = require("express");
const { body, validationResult } = require("express-validator");
const authController = require("../controllers/auth.controller");
const autenticar = require("../middlewares/auth.middleware");

const router = express.Router();

function validar(req, res, next) {
    const errores = validationResult(req);

    if (!errores.isEmpty()) {
        return res.status(422).json({
            error: true,
            mensaje: "Revisa los datos enviados",
            detalles: errores.array().map(e => ({
                campo: e.path,
                mensaje: e.msg
            }))
        });
    }

    next();
}

router.post(
    "/registro",
    [
        body("nombre")
            .trim()
            .notEmpty().withMessage("El nombre es obligatorio")
            .isLength({ max: 120 }).withMessage("El nombre no puede superar 120 caracteres"),
        body("email")
            .trim()
            .isEmail().withMessage("Ingresa un correo válido")
            .isLength({ max: 150 }).withMessage("El correo es demasiado largo")
            .normalizeEmail(),
        body("password")
            .isString().withMessage("La contraseña debe ser texto")
            .isLength({ min: 8, max: 72 }).withMessage("La contraseña debe tener entre 8 y 72 caracteres")
    ],
    validar,
    authController.registrar
);

router.post(
    "/login",
    [
        body("email")
            .trim()
            .isEmail().withMessage("Ingresa un correo válido")
            .normalizeEmail(),
        body("password")
            .isString().withMessage("La contraseña es obligatoria")
            .notEmpty().withMessage("La contraseña es obligatoria")
    ],
    validar,
    authController.iniciarSesion
);

router.get("/perfil", autenticar, authController.perfil);

module.exports = router;
