/**
 * Utilidad: respuesta de error consistente en toda la API.
 */
export const errorResponse = (res, status, message, details = null) => {
  return res.status(status).json({
    success: false,
    message,
    ...(details && { details })
  });
};

/**
 * Utilidad: respuesta de exito consistente.
 */
export const successResponse = (res, status, message, data = null) => {
  return res.status(status).json({
    success: true,
    message,
    ...(data !== null && { data })
  });
};

/**
 * Middleware global de errores (mejora del lab 07).
 * Captura errores propagados y unifica el formato de salida.
 */
export const errorHandler = (err, req, res, next) => {
  console.error("[ERROR]", err.message);

  // Errores de validacion de Sequelize
  if (err.name === "SequelizeValidationError" || err.name === "SequelizeUniqueConstraintError") {
    return res.status(400).json({
      success: false,
      message: "Error de validacion",
      details: err.errors?.map((e) => e.message)
    });
  }

  const status = err.status || 500;
  return res.status(status).json({
    success: false,
    message: err.message || "Error interno del servidor"
  });
};

/**
 * Middleware para rutas no encontradas (404).
 */
export const notFound = (req, res) => {
  return res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
};
