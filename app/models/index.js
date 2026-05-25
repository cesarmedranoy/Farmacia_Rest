import dbConfig from "../config/db.config.js";
import Sequelize from "sequelize";

const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
  host: dbConfig.HOST,
  port: dbConfig.PORT,
  dialect: dbConfig.dialect,
  pool: dbConfig.pool,
  logging: false
});

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// ===== Cargar modelos =====
db.user = (await import("./user.model.js")).default(sequelize, Sequelize);
db.role = (await import("./role.model.js")).default(sequelize, Sequelize);
db.laboratorio = (await import("./laboratorio.model.js")).default(sequelize, Sequelize);
db.medicamento = (await import("./medicamento.model.js")).default(sequelize, Sequelize);
db.compra = (await import("./compra.model.js")).default(sequelize, Sequelize);
db.detalleCompra = (await import("./detalleCompra.model.js")).default(sequelize, Sequelize);
db.venta = (await import("./venta.model.js")).default(sequelize, Sequelize);
db.detalleVenta = (await import("./detalleVenta.model.js")).default(sequelize, Sequelize);

// ===== Asociaciones =====

// Usuarios <-> Roles (muchos a muchos via user_roles)
db.role.belongsToMany(db.user, { through: "user_roles" });
db.user.belongsToMany(db.role, { through: "user_roles" });

// Laboratorio 1 -> N Compras
db.laboratorio.hasMany(db.compra, { foreignKey: "laboratorioId" });
db.compra.belongsTo(db.laboratorio, { foreignKey: "laboratorioId" });

// Usuario 1 -> N Compras (quien registro la compra)
db.user.hasMany(db.compra, { foreignKey: "usuarioId" });
db.compra.belongsTo(db.user, { foreignKey: "usuarioId" });

// Compra 1 -> N DetalleCompra
db.compra.hasMany(db.detalleCompra, { foreignKey: "compraId", as: "detalles", onDelete: "CASCADE" });
db.detalleCompra.belongsTo(db.compra, { foreignKey: "compraId" });

// Medicamento 1 -> N DetalleCompra
db.medicamento.hasMany(db.detalleCompra, { foreignKey: "medicamentoId" });
db.detalleCompra.belongsTo(db.medicamento, { foreignKey: "medicamentoId" });

// Usuario 1 -> N Ventas (quien registro la venta)
db.user.hasMany(db.venta, { foreignKey: "usuarioId" });
db.venta.belongsTo(db.user, { foreignKey: "usuarioId" });

// Venta 1 -> N DetalleVenta
db.venta.hasMany(db.detalleVenta, { foreignKey: "ventaId", as: "detalles", onDelete: "CASCADE" });
db.detalleVenta.belongsTo(db.venta, { foreignKey: "ventaId" });

// Medicamento 1 -> N DetalleVenta
db.medicamento.hasMany(db.detalleVenta, { foreignKey: "medicamentoId" });
db.detalleVenta.belongsTo(db.medicamento, { foreignKey: "medicamentoId" });

// Roles disponibles en el sistema
db.ROLES = ["admin", "vendedor", "almacen"];

export default db;
