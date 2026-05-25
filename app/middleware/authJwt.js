import jwt from "jsonwebtoken";
import db from "../models/index.js";

const User = db.user;
const Role = db.role;

// Verificar Token JWT
const verifyToken = (req, res, next) => {
  let token = req.headers["authorization"];

  if (!token) {
    return res.status(403).json({ success: false, message: "No se proporciono token" });
  }

  // Soporta formato "Bearer <token>"
  token = token.replace("Bearer ", "");

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ success: false, message: "No autorizado: token invalido o expirado" });
    }
    req.userId = decoded.id;
    next();
  });
};

/**
 * Factory genérico: verifica que el usuario tenga al menos uno
 * de los roles permitidos. Evita repetir codigo por cada rol.
 */
const hasRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const user = await User.findByPk(req.userId, { include: Role });

      if (!user) {
        return res.status(404).json({ success: false, message: "Usuario no encontrado" });
      }

      const userRoles = user.roles.map((r) => r.name);
      const autorizado = userRoles.some((r) => allowedRoles.includes(r));

      if (autorizado) {
        return next();
      }

      return res.status(403).json({
        success: false,
        message: `Acceso denegado. Se requiere uno de los roles: ${allowedRoles.join(", ")}`
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  };
};

// Atajos por rol (legibilidad en las rutas)
const isAdmin = hasRole("admin");
const isVendedor = hasRole("vendedor", "admin"); // admin tambien puede vender
const isAlmacen = hasRole("almacen", "admin"); // admin tambien gestiona almacen

export const authJwt = {
  verifyToken,
  hasRole,
  isAdmin,
  isVendedor,
  isAlmacen
};
