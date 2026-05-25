import { signup, signin } from "../controllers/auth.controller.js";
import { verifySignUp } from "../middleware/verifySignUp.js";

export default function (app) {
  app.post(
    "/api/auth/signup",
    [verifySignUp.checkDuplicateUsernameOrEmail, verifySignUp.checkRolesExisted],
    signup
  );
  app.post("/api/auth/signin", signin);
}
