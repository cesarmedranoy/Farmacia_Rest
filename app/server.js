import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import db from "./models/index.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Servir el panel de pruebas (UI) desde la carpeta /public
app.use(express.static(path.join(__dirname, "..", "public")));

// Healthcheck JSON de la API
app.get("/api", (req, res) => {
  res.json({
    success: true,
    message: "API de Farmacia funcionando correctamente",
    version: "1.0.0",
    endpoints: ["/api/auth", "/api/medicamentos", "/api/laboratorios", "/api/compras", "/api/ventas"]
  });
});

// ===== Rutas =====
import authRoutes from "./routes/auth.routes.js";
import medicamentoRoutes from "./routes/medicamento.routes.js";
import laboratorioRoutes from "./routes/laboratorio.routes.js";
import compraRoutes from "./routes/compra.routes.js";
import ventaRoutes from "./routes/venta.routes.js";

authRoutes(app);
medicamentoRoutes(app);
laboratorioRoutes(app);
compraRoutes(app);
ventaRoutes(app);

// Manejo de rutas no encontradas y errores (al final)
app.use(notFound);
app.use(errorHandler);

// ===== Inicializacion de BD =====
const isDev = process.env.NODE_ENV === "development";

// alter:true ajusta tablas sin borrar datos (mas seguro que force:true)
await db.sequelize.sync({ alter: isDev });

// Sembrar roles si no existen
const count = await db.role.count();
if (count === 0) {
  await db.role.bulkCreate([
    { id: 1, name: "admin" },
    { id: 2, name: "vendedor" },
    { id: 3, name: "almacen" }
  ]);
  console.log("Roles iniciales creados: admin, vendedor, almacen");
}

// ===== Levantar servidor =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
  console.log(`Modo: ${process.env.NODE_ENV || "production"}`);
});
