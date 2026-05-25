import db from "../models/index.js";
import { errorResponse, successResponse } from "../middleware/errorHandler.js";

const Laboratorio = db.laboratorio;

export const create = async (req, res) => {
  try {
    const { nombre, ruc, telefono, direccion } = req.body || {};
    if (!nombre) {
      return errorResponse(res, 400, "El nombre del laboratorio es obligatorio");
    }

    const existe = await Laboratorio.findOne({ where: { nombre } });
    if (existe) {
      return errorResponse(res, 400, "Ya existe un laboratorio con ese nombre");
    }

    const laboratorio = await Laboratorio.create({
      nombre,
      ruc: ruc || null,
      telefono: telefono || null,
      direccion: direccion || null
    });

    return successResponse(res, 201, "Laboratorio creado correctamente", laboratorio);
  } catch (error) {
    return errorResponse(res, 500, "Error al crear laboratorio", error.message);
  }
};

export const findAll = async (req, res) => {
  try {
    const laboratorios = await Laboratorio.findAll({ order: [["id", "ASC"]] });
    return successResponse(res, 200, "Lista de laboratorios", laboratorios);
  } catch (error) {
    return errorResponse(res, 500, "Error al listar laboratorios", error.message);
  }
};

export const findOne = async (req, res) => {
  try {
    const laboratorio = await Laboratorio.findByPk(req.params.id);
    if (!laboratorio) {
      return errorResponse(res, 404, "Laboratorio no encontrado");
    }
    return successResponse(res, 200, "Laboratorio encontrado", laboratorio);
  } catch (error) {
    return errorResponse(res, 500, "Error al obtener laboratorio", error.message);
  }
};

export const update = async (req, res) => {
  try {
    const laboratorio = await Laboratorio.findByPk(req.params.id);
    if (!laboratorio) {
      return errorResponse(res, 404, "Laboratorio no encontrado");
    }
    const { nombre, ruc, telefono, direccion } = req.body || {};
    await laboratorio.update({
      nombre: nombre ?? laboratorio.nombre,
      ruc: ruc ?? laboratorio.ruc,
      telefono: telefono ?? laboratorio.telefono,
      direccion: direccion ?? laboratorio.direccion
    });
    return successResponse(res, 200, "Laboratorio actualizado correctamente", laboratorio);
  } catch (error) {
    return errorResponse(res, 500, "Error al actualizar laboratorio", error.message);
  }
};

export const remove = async (req, res) => {
  try {
    const laboratorio = await Laboratorio.findByPk(req.params.id);
    if (!laboratorio) {
      return errorResponse(res, 404, "Laboratorio no encontrado");
    }
    await laboratorio.destroy();
    return successResponse(res, 200, "Laboratorio eliminado correctamente");
  } catch (error) {
    return errorResponse(res, 500, "Error al eliminar laboratorio", error.message);
  }
};
