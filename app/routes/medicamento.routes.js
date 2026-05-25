import * as medicamento from "../controllers/medicamento.controller.js";
import { authJwt } from "../middleware/authJwt.js";

export default function (app) {
  // Listar y ver: cualquier usuario autenticado
  app.get("/api/medicamentos", [authJwt.verifyToken], medicamento.findAll);
  app.get("/api/medicamentos/:id", [authJwt.verifyToken], medicamento.findOne);

  // Crear y actualizar: ALMACEN o ADMIN
  app.post("/api/medicamentos", [authJwt.verifyToken, authJwt.isAlmacen], medicamento.create);
  app.put("/api/medicamentos/:id", [authJwt.verifyToken, authJwt.isAlmacen], medicamento.update);

  // Eliminar: solo ADMIN
  app.delete("/api/medicamentos/:id", [authJwt.verifyToken, authJwt.isAdmin], medicamento.remove);
}
