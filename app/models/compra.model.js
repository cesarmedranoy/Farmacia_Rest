export default (sequelize, Sequelize) => {
  return sequelize.define(
    "compras",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      fecha: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      total: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      }
      // laboratorioId y usuarioId se agregan por asociacion (index.js)
    },
    {
      timestamps: true
    }
  );
};
