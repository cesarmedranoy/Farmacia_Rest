import db from "../models/index.js";

const ROLES = db.ROLES;
const User = db.user;

// Verifica que username/email no existan previamente
export const checkDuplicateUsernameOrEmail = async (req, res, next) => {
  try {
    const userByUsername = await User.findOne({
      where: { username: req.body.username }
    });
    if (userByUsername) {
      return res.status(400).json({ success: false, message: "El username ya esta en uso" });
    }

    const userByEmail = await User.findOne({
      where: { email: req.body.email }
    });
    if (userByEmail) {
      return res.status(400).json({ success: false, message: "El email ya esta en uso" });
    }

    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Verifica que los roles enviados existan en el catalogo
export const checkRolesExisted = (req, res, next) => {
  if (req.body.roles) {
    for (const rol of req.body.roles) {
      if (!ROLES.includes(rol)) {
        return res.status(400).json({
          success: false,
          message: `El rol '${rol}' no existe. Roles validos: ${ROLES.join(", ")}`
        });
      }
    }
  }
  next();
};

export const verifySignUp = {
  checkDuplicateUsernameOrEmail,
  checkRolesExisted
};
