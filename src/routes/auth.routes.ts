import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { authLimiter } from "../middlewares/rateLimit.middleware";
import {
  register,
  login,
  me,
  credentialsSchema,
  registerSchema,
} from "../controllers/auth.controller";

const router = Router();

router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/login", authLimiter, validate(credentialsSchema), login);
router.get("/me", authenticate, me);

export default router;
