import { Router } from "express";
import {
  getMe,
  loginUser,
  registerUser,
} from "../controllers/auth.controller.js";
import {
  loginValidator,
  registerValidator,
} from "../validators/auth.validator.js";
import { identifyUser } from "../middleware/auth.middleware.js";

const authRouter = Router();

authRouter.post("/register", registerValidator, registerUser);

authRouter.post("/login", loginValidator, loginUser);

authRouter.get("/me", identifyUser, getMe);

export default authRouter;
