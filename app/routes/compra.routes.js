import * as compra from "../controllers/compra.controller.js";
import { authJwt } from "../middleware/authJwt.js";

export default function (app) {
  // Compras: rol ALMACEN o ADMIN
  app.post("/api/compras", [authJwt.verifyToken, authJwt.isAlmacen], compra.create);
  app.get("/api/compras", [authJwt.verifyToken, authJwt.isAlmacen], compra.findAll);
  app.get("/api/compras/:id", [authJwt.verifyToken, authJwt.isAlmacen], compra.findOne);
}
