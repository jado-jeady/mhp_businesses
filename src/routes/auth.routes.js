import { Router } from "express";
import { body } from "express-validator";
import * as auth from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.js";
import { authenticate } from "../middlewares/authenticate.js";

const router = Router();

router.post(
  "/register",
  [
    body("fullName").trim().notEmpty(),
    body("email").isEmail(),
    body("phone").notEmpty(),
    body("password").isLength({ min: 6 }),
    validate,
  ],
  auth.register,
);

router.post(
  "/login",
  [body("email").isEmail(), body("password").notEmpty(), validate],
  auth.login,
);

router.post("/refresh", auth.refresh);
router.get("/me", authenticate, auth.me);

export default router;
