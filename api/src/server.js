require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const app = express();

app.use(helmet());
app.use(cors({
    origin: process.env.WEB_URL || "http://localhost:5173"
}));
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
    res.json({
        proyecto: "VigíaRío Iquitos",
        mensaje: "Servicio de monitoreo y atención de inundaciones",
        estado: "activo"
    });
});

app.use("/api/health", require("./routes/health.routes"));
app.use(require("./middlewares/error.middleware"));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`VigíaRío API ejecutándose en http://localhost:${PORT}`);
});
