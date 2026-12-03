const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/", async (req, res, next) => {
    try {
        await db.query("SELECT 1");
        res.json({
            error: false,
            proyecto: "VigíaRío Iquitos",
            mensaje: "API funcionando correctamente",
            base_datos: "Conectada"
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
