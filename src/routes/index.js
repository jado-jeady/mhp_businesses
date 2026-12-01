import { Router } from "express";
import authRoutes from "./auth.routes.js";
import publicRoutes from "./public.routes.js";
import adminRoutes from "./admin.routes.js";
import doctorRoutes from "./doctor.routes.js";
import * as appointments from "../controllers/appointment.controller.js";
import { authenticate } from "../middlewares/authenticate.js";

const router = Router();

router.get("/health", (req, res) =>
  res.json({
    status: "ok",
    timestamp: new Date(),
    message: "MHP Partners API is running",
  }),
);

router.use("/auth", authRoutes);
router.use("/", publicRoutes);
router.use("/admin", adminRoutes);
router.use("/doctor", doctorRoutes);

// Authed patient endpoints
router.get("/me/appointments", authenticate, appointments.listMine);

export default router;
