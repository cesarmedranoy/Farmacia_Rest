import * as laboratorio from "../controllers/laboratorio.controller.js";
import { authJwt } from "../middleware/authJwt.js";

export default function (app) {
  // Listar y ver: cualquier usuario autenticado
  app.get("/api/laboratorios", [authJwt.verifyToken], laboratorio.findAll);
  app.get("/api/laboratorios/:id", [authJwt.verifyToken], laboratorio.findOne);

  // Crear y actualizar: ALMACEN o ADMIN
  app.post("/api/laboratorios", [authJwt.verifyToken, authJwt.isAlmacen], laboratorio.create);
  app.put("/api/laboratorios/:id", [authJwt.verifyToken, authJwt.isAlmacen], laboratorio.update);

  // Eliminar: solo ADMIN
  app.delete("/api/laboratorios/:id", [authJwt.verifyToken, authJwt.isAdmin], laboratorio.remove);
}
