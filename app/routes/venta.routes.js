import * as venta from "../controllers/venta.controller.js";
import { authJwt } from "../middleware/authJwt.js";

export default function (app) {
  // Ventas: rol VENDEDOR o ADMIN
  app.post("/api/ventas", [authJwt.verifyToken, authJwt.isVendedor], venta.create);
  app.get("/api/ventas", [authJwt.verifyToken, authJwt.isVendedor], venta.findAll);
  app.get("/api/ventas/:id", [authJwt.verifyToken, authJwt.isVendedor], venta.findOne);
}
