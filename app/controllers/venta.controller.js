import db from "../models/index.js";
import { errorResponse, successResponse } from "../middleware/errorHandler.js";

const Venta = db.venta;
const DetalleVenta = db.detalleVenta;
const Medicamento = db.medicamento;

/**
 * Registrar orden de venta.
 * - Valida stock disponible ANTES de vender
 * - Crea venta + detalles
 * - DESCUENTA automaticamente el stock
 * - Todo dentro de una TRANSACCION (si un item falla, se revierte todo)
 *
 * Body esperado:
 * {
 *   "cliente": "Juan Perez",
 *   "detalles": [
 *     { "medicamentoId": 1, "cantidad": 3 }
 *   ]
 * }
 * El precio_unitario se toma del precio actual del medicamento (no del cliente).
 */
export const create = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const { cliente, detalles } = req.body || {};

    if (!Array.isArray(detalles) || detalles.length === 0) {
      await t.rollback();
      return errorResponse(res, 400, "Debe incluir al menos un detalle de venta");
    }

    // Crear cabecera de venta (usuarioId viene del token)
    const venta = await Venta.create(
      { cliente: cliente || null, usuarioId: req.userId, total: 0 },
      { transaction: t }
    );

    let total = 0;

    for (const item of detalles) {
      const { medicamentoId, cantidad } = item;

      if (!medicamentoId || !cantidad) {
        await t.rollback();
        return errorResponse(res, 400, "Cada detalle requiere medicamentoId y cantidad");
      }
      if (Number(cantidad) <= 0) {
        await t.rollback();
        return errorResponse(res, 400, "La cantidad debe ser mayor a 0");
      }

      const medicamento = await Medicamento.findByPk(medicamentoId, { transaction: t });
      if (!medicamento) {
        await t.rollback();
        return errorResponse(res, 404, `Medicamento con id ${medicamentoId} no encontrado`);
      }

      // VALIDACION CLAVE: no vender sin stock suficiente
      if (medicamento.stock < Number(cantidad)) {
        await t.rollback();
        return errorResponse(
          res,
          400,
          `Stock insuficiente para '${medicamento.nombre}'. Disponible: ${medicamento.stock}, solicitado: ${cantidad}`
        );
      }

      // El precio lo define el sistema (precio actual del medicamento)
      const precio_unitario = Number(medicamento.precio);
      const subtotal = precio_unitario * Number(cantidad);
      total += subtotal;

      await DetalleVenta.create(
        {
          ventaId: venta.id,
          medicamentoId,
          cantidad: Number(cantidad),
          precio_unitario,
          subtotal
        },
        { transaction: t }
      );

      // DESCONTAR stock automaticamente
      await medicamento.update(
        { stock: medicamento.stock - Number(cantidad) },
        { transaction: t }
      );
    }

    await venta.update({ total }, { transaction: t });

    await t.commit();

    const ventaCompleta = await Venta.findByPk(venta.id, {
      include: [{ model: DetalleVenta, as: "detalles" }]
    });

    return successResponse(res, 201, "Venta registrada correctamente. Stock descontado.", ventaCompleta);
  } catch (error) {
    await t.rollback();
    return errorResponse(res, 500, "Error al registrar venta", error.message);
  }
};

export const findAll = async (req, res) => {
  try {
    const ventas = await Venta.findAll({
      include: [{ model: DetalleVenta, as: "detalles" }],
      order: [["id", "DESC"]]
    });
    return successResponse(res, 200, "Lista de ventas", ventas);
  } catch (error) {
    return errorResponse(res, 500, "Error al listar ventas", error.message);
  }
};

export const findOne = async (req, res) => {
  try {
    const venta = await Venta.findByPk(req.params.id, {
      include: [{ model: DetalleVenta, as: "detalles" }]
    });
    if (!venta) {
      return errorResponse(res, 404, "Venta no encontrada");
    }
    return successResponse(res, 200, "Venta encontrada", venta);
  } catch (error) {
    return errorResponse(res, 500, "Error al obtener venta", error.message);
  }
};
