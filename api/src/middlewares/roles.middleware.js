const roles = (...permitidos) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: true,
      mensaje: "Sesión no válida",
      detalles: []
    });
  }

  if (!permitidos.includes(req.user.rol)) {
    return res.status(403).json({
      error: true,
      mensaje: "No tienes permiso para realizar esta acción",
      detalles: []
    });
  }

  next();
};

module.exports = roles;
