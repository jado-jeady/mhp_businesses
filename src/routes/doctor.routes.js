import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import db from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { updateStatus } from "../controllers/appointment.controller.js";

const router = Router();
router.use(authenticate, authorize("doctor"));

router.get(
  "/appointments",
  asyncHandler(async (req, res) => {
    const doctor = await db.Doctor.findOne({ where: { userId: req.user.id } });
    if (!doctor)
      return res.status(404).json({ message: "Doctor profile not found" });
    const appts = await db.Appointment.findAll({
      where: { doctorId: doctor.id },
      include: [
        { model: db.Service, as: "service", attributes: ["id", "title"] },
      ],
      order: [
        ["appointmentDate", "DESC"],
        ["startTime", "DESC"],
      ],
    });
    res.json({ data: appts });
  }),
);

router.patch("/appointments/:id/status", updateStatus);

router.get(
  "/availability",
  asyncHandler(async (req, res) => {
    const doctor = await db.Doctor.findOne({ where: { userId: req.user.id } });
    if (!doctor)
      return res.status(404).json({ message: "Doctor profile not found" });
    const rows = await db.DoctorAvailability.findAll({
      where: { doctorId: doctor.id },
    });
    res.json({ data: rows });
  }),
);

router.put(
  "/availability",
  asyncHandler(async (req, res) => {
    const doctor = await db.Doctor.findOne({ where: { userId: req.user.id } });
    if (!doctor)
      return res.status(404).json({ message: "Doctor profile not found" });
    const { availabilities = [] } = req.body;
    await db.sequelize.transaction(async (t) => {
      await db.DoctorAvailability.destroy({
        where: { doctorId: doctor.id },
        transaction: t,
      });
      if (availabilities.length) {
        await db.DoctorAvailability.bulkCreate(
          availabilities.map((a) => ({ ...a, doctorId: doctor.id })),
          { transaction: t },
        );
      }
    });
    res.json({ message: "Availability updated" });
  }),
);

export default router;
