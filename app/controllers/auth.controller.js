import db from "../models/index.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { errorResponse } from "../middleware/errorHandler.js";

dotenv.config();

const User = db.user;
const Role = db.role;

// Validacion basica de email
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/**
 * SIGNUP - Registro de usuario
 * - Valida campos obligatorios
 * - Verifica duplicados
 * - Hashea password con bcrypt
 * - Asigna roles validados (o "vendedor" por defecto)
 * - Usa transaccion para integridad
 */
export const signup = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const { username, email, password, roles } = req.body || {};

    // Validaciones de entrada
    if (!username || !email || !password) {
      await t.rollback();
      return errorResponse(res, 400, "Faltan campos requeridos: username, email, password");
    }
    if (username.length < 3) {
      await t.rollback();
      return errorResponse(res, 400, "El username debe tener al menos 3 caracteres");
    }
    if (!isValidEmail(email)) {
      await t.rollback();
      return errorResponse(res, 400, "Email invalido");
    }
    if (password.length < 6) {
      await t.rollback();
      return errorResponse(res, 400, "El password debe tener al menos 6 caracteres");
    }

    // Verificar duplicados (defensa adicional al middleware)
    const exists = await User.findOne({
      where: { [db.Sequelize.Op.or]: [{ username }, { email }] },
      transaction: t
    });
    if (exists) {
      await t.rollback();
      return errorResponse(res, 400, "Username o email ya estan en uso");
    }

    // Verificar que existan roles en BD
    const rolesCount = await Role.count({ transaction: t });
    if (rolesCount === 0) {
      await t.rollback();
      return errorResponse(res, 500, "No existen roles en la base de datos. Inicializa roles primero.");
    }

    // Crear usuario con password hasheado
    const user = await User.create(
      {
        username,
        email,
        password: bcrypt.hashSync(password, 10)
      },
      { transaction: t }
    );

    // Resolver roles a asignar
    let rolesToAssign = [];
    if (Array.isArray(roles) && roles.length > 0) {
      const foundRoles = await Role.findAll({ where: { name: roles }, transaction: t });
      if (foundRoles.length !== roles.length) {
        await t.rollback();
        return errorResponse(res, 400, "Uno o mas roles no existen");
      }
      rolesToAssign = foundRoles;
    } else {
      // Rol por defecto: vendedor
      const defaultRole = await Role.findOne({ where: { name: "vendedor" }, transaction: t });
      if (!defaultRole) {
        await t.rollback();
        return errorResponse(res, 500, "No existe el rol por defecto 'vendedor'");
      }
      rolesToAssign = [defaultRole];
    }

    await user.setRoles(rolesToAssign, { transaction: t });
    await t.commit();

    return res.status(201).json({
      success: true,
      message: "Usuario registrado correctamente",
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        roles: rolesToAssign.map((r) => r.name)
      }
    });
  } catch (error) {
    await t.rollback();
    if (error.name === "SequelizeUniqueConstraintError") {
      return errorResponse(res, 400, "Username o email ya estan en uso");
    }
    return errorResponse(res, 500, "Error al registrar usuario", error.message);
  }
};

/**
 * SIGNIN - Login
 * - Valida credenciales
 * - Compara password con bcrypt
 * - Genera JWT con roles del usuario
 */
export const signin = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return errorResponse(res, 400, "Email y password son requeridos");
    }

    const user = await User.findOne({
      where: { email },
      include: { model: Role, through: { attributes: [] } }
    });

    if (!user) {
      return errorResponse(res, 404, "Usuario no encontrado");
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return errorResponse(res, 401, "Password incorrecto");
    }

    const authorities = user.roles?.map((r) => r.name) || [];

    const token = jwt.sign({ id: user.id, roles: authorities }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h"
    });

    return res.status(200).json({
      success: true,
      message: "Login exitoso",
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        roles: authorities,
        accessToken: token
      }
    });
  } catch (error) {
    return errorResponse(res, 500, "Error en login", error.message);
  }
};
