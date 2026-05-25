export default (sequelize, Sequelize) => {
  return sequelize.define(
    "ventas",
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
      cliente: {
        type: Sequelize.STRING,
        allowNull: true
      },
      total: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      }
      // usuarioId se agrega por asociacion (index.js)
    },
    {
      timestamps: true
    }
  );
};
