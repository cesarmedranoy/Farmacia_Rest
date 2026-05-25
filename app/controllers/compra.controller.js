import db from "../models/index.js";
import { errorResponse, successResponse } from "../middleware/errorHandler.js";

const Compra = db.compra;
const DetalleCompra = db.detalleCompra;
const Medicamento = db.medicamento;
const Laboratorio = db.laboratorio;

/**
 * Registrar orden de compra.
 * - Valida laboratorio y detalles
 * - Crea compra + detalles
 * - AUMENTA automaticamente el stock de cada medicamento
 * - Todo dentro de una TRANSACCION (si algo falla, se revierte todo)
 *
 * Body esperado:
 * {
 *   "laboratorioId": 1,
 *   "detalles": [
 *     { "medicamentoId": 1, "cantidad": 50, "precio_unitario": 2.50 }
 *   ]
 * }
 */
export const create = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const { laboratorioId, detalles } = req.body || {};

    // Validaciones de entrada
    if (!laboratorioId) {
      await t.rollback();
      return errorResponse(res, 400, "El laboratorioId es obligatorio");
    }
    if (!Array.isArray(detalles) || detalles.length === 0) {
      await t.rollback();
      return errorResponse(res, 400, "Debe incluir al menos un detalle de compra");
    }

    // Verificar laboratorio
    const laboratorio = await Laboratorio.findByPk(laboratorioId, { transaction: t });
    if (!laboratorio) {
      await t.rollback();
      return errorResponse(res, 404, "Laboratorio no encontrado");
    }

    // Crear cabecera de compra (usuarioId viene del token)
    const compra = await Compra.create(
      { laboratorioId, usuarioId: req.userId, total: 0 },
      { transaction: t }
    );

    let total = 0;

    // Procesar cada detalle
    for (const item of detalles) {
      const { medicamentoId, cantidad, precio_unitario } = item;

      if (!medicamentoId || !cantidad || precio_unitario == null) {
        await t.rollback();
        return errorResponse(res, 400, "Cada detalle requiere medicamentoId, cantidad y precio_unitario");
      }
      if (Number(cantidad) <= 0) {
        await t.rollback();
        return errorResponse(res, 400, "La cantidad debe ser mayor a 0");
      }
      if (Number(precio_unitario) < 0) {
        await t.rollback();
        return errorResponse(res, 400, "El precio_unitario no puede ser negativo");
      }

      const medicamento = await Medicamento.findByPk(medicamentoId, { transaction: t });
      if (!medicamento) {
        await t.rollback();
        return errorResponse(res, 404, `Medicamento con id ${medicamentoId} no encontrado`);
      }

      const subtotal = Number(cantidad) * Number(precio_unitario);
      total += subtotal;

      // Crear detalle
      await DetalleCompra.create(
        {
          compraId: compra.id,
          medicamentoId,
          cantidad: Number(cantidad),
          precio_unitario: Number(precio_unitario),
          subtotal
        },
        { transaction: t }
      );

      // AUMENTAR stock automaticamente
      await medicamento.update(
        { stock: medicamento.stock + Number(cantidad) },
        { transaction: t }
      );
    }

    // Actualizar total de la compra
    await compra.update({ total }, { transaction: t });

    await t.commit();

    // Devolver compra completa con detalles
    const compraCompleta = await Compra.findByPk(compra.id, {
      include: [{ model: DetalleCompra, as: "detalles" }, { model: Laboratorio }]
    });

    return successResponse(res, 201, "Compra registrada correctamente. Stock actualizado.", compraCompleta);
  } catch (error) {
    await t.rollback();
    return errorResponse(res, 500, "Error al registrar compra", error.message);
  }
};

// Listar compras con detalles
export const findAll = async (req, res) => {
  try {
    const compras = await Compra.findAll({
      include: [{ model: DetalleCompra, as: "detalles" }, { model: Laboratorio }],
      order: [["id", "DESC"]]
    });
    return successResponse(res, 200, "Lista de compras", compras);
  } catch (error) {
    return errorResponse(res, 500, "Error al listar compras", error.message);
  }
};

// Obtener una compra por id
export const findOne = async (req, res) => {
  try {
    const compra = await Compra.findByPk(req.params.id, {
      include: [{ model: DetalleCompra, as: "detalles" }, { model: Laboratorio }]
    });
    if (!compra) {
      return errorResponse(res, 404, "Compra no encontrada");
    }
    return successResponse(res, 200, "Compra encontrada", compra);
  } catch (error) {
    return errorResponse(res, 500, "Error al obtener compra", error.message);
  }
};
