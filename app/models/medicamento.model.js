export default (sequelize, Sequelize) => {
  return sequelize.define(
    "medicamentos",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      nombre: {
        type: Sequelize.STRING,
        allowNull: false,
        validate: {
          notEmpty: true
        }
      },
      descripcion: {
        type: Sequelize.STRING,
        allowNull: true
      },
      precio: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0
        }
      },
      stock: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0
        }
      },
      fecha_vencimiento: {
        type: Sequelize.DATEONLY,
        allowNull: true
      }
    },
    {
      timestamps: true
    }
  );
};
