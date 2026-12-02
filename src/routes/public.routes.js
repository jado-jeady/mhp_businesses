import { Router } from "express";
import { body } from "express-validator";
import * as services from "../controllers/service.controller.js";
import * as hospitals from "../controllers/hospital.controller.js";
import * as doctors from "../controllers/doctor.controller.js";
import * as appointments from "../controllers/appointment.controller.js";
import * as enquiries from "../controllers/enquiry.controller.js";
import * as partnerships from "../controllers/partnership.controller.js";

import { optionalAuth } from "../middlewares/authenticate.js";
import { validate } from "../middlewares/validate.js";

const router = Router();
router.get("/services", services.listPublic);
router.get("/services/:slug", services.getBySlug);
router.post(
  "/services/:slug/register",
  [
    body("fullName").trim().notEmpty(),
    body("email").isEmail(),
    body("phone").notEmpty(),
    validate,
  ],
  services.registerForService,
);
router.get("/services", services.listPublic);
router.get("/hospitals", hospitals.listPublic);
router.get("/hospitals/:id", hospitals.getOne);
router.get("/doctors", doctors.listPublic);
router.get("/doctors/:id", doctors.getOne);
router.get("/doctors/:id/slots", doctors.getSlots);

router.post(
  "/appointments",
  optionalAuth,
  [
    body("doctorId").isUUID(),
    body("appointmentDate").matches(/^\d{4}-\d{2}-\d{2}$/),
    body("startTime").notEmpty(),
    validate,
  ],
  appointments.create,
);

router.get("/appointments/:reference", appointments.getByReference);

router.post(
  "/enquiries",
  [
    body("name").trim().notEmpty(),
    body("email").isEmail(),
    body("message").trim().notEmpty(),
    validate,
  ],
  enquiries.create,
);

router.post(
  "/partnerships",
  [
    body("hospitalName").trim().notEmpty(),
    body("contactPerson").trim().notEmpty(),
    body("email").isEmail(),
    body("phone").notEmpty(),
    validate,
  ],
  partnerships.create,
);

export default router;
