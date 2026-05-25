import db from "../models/index.js";
import bcrypt from "bcryptjs";

/**
 * Seeder opcional: crea un usuario admin y datos basicos de prueba.
 * Ejecutar con: npm run seed
 * Requiere que el servidor se haya levantado al menos una vez (tablas creadas).
 */
const seed = async () => {
  try {
    await db.sequelize.authenticate();

    // Asegurar roles
    let count = await db.role.count();
    if (count === 0) {
      await db.role.bulkCreate([
        { id: 1, name: "admin" },
        { id: 2, name: "vendedor" },
        { id: 3, name: "almacen" }
      ]);
      console.log("Roles creados");
    }

    // Crear admin si no existe
    const adminExiste = await db.user.findOne({ where: { email: "admin@farmacia.com" } });
    if (!adminExiste) {
      const admin = await db.user.create({
        username: "admin",
        email: "admin@farmacia.com",
        password: bcrypt.hashSync("admin123", 10)
      });
      const rolAdmin = await db.role.findOne({ where: { name: "admin" } });
      await admin.setRoles([rolAdmin]);
      console.log("Usuario admin creado -> email: admin@farmacia.com / password: admin123");
    }

    // Laboratorio de ejemplo
    const labExiste = await db.laboratorio.findOne({ where: { nombre: "Laboratorio Genfar" } });
    if (!labExiste) {
      await db.laboratorio.create({ nombre: "Laboratorio Genfar", ruc: "20123456789", telefono: "999888777" });
      console.log("Laboratorio de ejemplo creado");
    }

    // Medicamento de ejemplo
    const medExiste = await db.medicamento.findOne({ where: { nombre: "Paracetamol 500mg" } });
    if (!medExiste) {
      await db.medicamento.create({
        nombre: "Paracetamol 500mg",
        descripcion: "Analgesico y antipiretico",
        precio: 2.5,
        stock: 100
      });
      console.log("Medicamento de ejemplo creado");
    }

    console.log("Seed completado.");
    process.exit(0);
  } catch (error) {
    console.error("Error en seed:", error.message);
    process.exit(1);
  }
};

seed();
