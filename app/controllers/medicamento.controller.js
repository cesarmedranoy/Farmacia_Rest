import db from "../models/index.js";
import { errorResponse, successResponse } from "../middleware/errorHandler.js";

const Medicamento = db.medicamento;

// Crear medicamento
export const create = async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock, fecha_vencimiento } = req.body || {};

    if (!nombre) {
      return errorResponse(res, 400, "El nombre del medicamento es obligatorio");
    }
    if (precio == null || isNaN(precio) || Number(precio) < 0) {
      return errorResponse(res, 400, "El precio debe ser un numero mayor o igual a 0");
    }
    if (stock != null && (isNaN(stock) || Number(stock) < 0)) {
      return errorResponse(res, 400, "El stock debe ser un numero mayor o igual a 0");
    }

    const medicamento = await Medicamento.create({
      nombre,
      descripcion: descripcion || null,
      precio: Number(precio),
      stock: stock != null ? Number(stock) : 0,
      fecha_vencimiento: fecha_vencimiento || null
    });

    return successResponse(res, 201, "Medicamento creado correctamente", medicamento);
  } catch (error) {
    return errorResponse(res, 500, "Error al crear medicamento", error.message);
  }
};

// Listar todos los medicamentos
export const findAll = async (req, res) => {
  try {
    const medicamentos = await Medicamento.findAll({ order: [["id", "ASC"]] });
    return successResponse(res, 200, "Lista de medicamentos", medicamentos);
  } catch (error) {
    return errorResponse(res, 500, "Error al listar medicamentos", error.message);
  }
};

// Obtener un medicamento por id
export const findOne = async (req, res) => {
  try {
    const medicamento = await Medicamento.findByPk(req.params.id);
    if (!medicamento) {
      return errorResponse(res, 404, "Medicamento no encontrado");
    }
    return successResponse(res, 200, "Medicamento encontrado", medicamento);
  } catch (error) {
    return errorResponse(res, 500, "Error al obtener medicamento", error.message);
  }
};

// Actualizar medicamento (precio, stock, fechas, etc.)
export const update = async (req, res) => {
  try {
    const medicamento = await Medicamento.findByPk(req.params.id);
    if (!medicamento) {
      return errorResponse(res, 404, "Medicamento no encontrado");
    }

    const { nombre, descripcion, precio, stock, fecha_vencimiento } = req.body || {};

    if (precio != null && (isNaN(precio) || Number(precio) < 0)) {
      return errorResponse(res, 400, "El precio debe ser un numero mayor o igual a 0");
    }
    if (stock != null && (isNaN(stock) || Number(stock) < 0)) {
      return errorResponse(res, 400, "El stock debe ser un numero mayor o igual a 0");
    }

    await medicamento.update({
      nombre: nombre ?? medicamento.nombre,
      descripcion: descripcion ?? medicamento.descripcion,
      precio: precio != null ? Number(precio) : medicamento.precio,
      stock: stock != null ? Number(stock) : medicamento.stock,
      fecha_vencimiento: fecha_vencimiento ?? medicamento.fecha_vencimiento
    });

    return successResponse(res, 200, "Medicamento actualizado correctamente", medicamento);
  } catch (error) {
    return errorResponse(res, 500, "Error al actualizar medicamento", error.message);
  }
};

// Eliminar medicamento (solo ADMIN, controlado en rutas)
export const remove = async (req, res) => {
  try {
    const medicamento = await Medicamento.findByPk(req.params.id);
    if (!medicamento) {
      return errorResponse(res, 404, "Medicamento no encontrado");
    }
    await medicamento.destroy();
    return successResponse(res, 200, "Medicamento eliminado correctamente");
  } catch (error) {
    return errorResponse(res, 500, "Error al eliminar medicamento", error.message);
  }
};
