import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import * as services from "../controllers/service.controller.js";
import * as hospitals from "../controllers/hospital.controller.js";
import * as doctors from "../controllers/doctor.controller.js";
import * as appointments from "../controllers/appointment.controller.js";
import * as enquiries from "../controllers/enquiry.controller.js";
import * as partnerships from "../controllers/partnership.controller.js";

const router = Router();
router.use(authenticate, authorize("super_admin"));

// Services
router.get("/services", services.listAdmin);
router.post("/services", services.create);
router.put("/services/:id", services.update);
router.patch("/services/:id/toggle-publish", services.togglePublish);
router.delete("/services/:id", services.remove);

router.get("/services/:id", services.getOneAdmin);
router.get("/services/:id/registrations", services.listRegistrations);
router.patch("/registrations/:id/status", services.updateRegistrationStatus);

// Hospitals
router.get("/hospitals", hospitals.listAdmin);
router.post("/hospitals", hospitals.create);
router.put("/hospitals/:id", hospitals.update);
router.delete("/hospitals/:id", hospitals.remove);

// Doctors
router.get("/doctors", doctors.listAdmin);
router.post("/doctors", doctors.create);
router.put("/doctors/:id", doctors.update);
router.delete("/doctors/:id", doctors.remove);

// Appointments
router.get("/appointments", appointments.listAdmin);
router.patch("/appointments/:id/status", appointments.updateStatus);

// Enquiries
router.get("/enquiries", enquiries.listAdmin);
router.patch("/enquiries/:id", enquiries.update);

// Partnerships
router.get("/partnerships", partnerships.listAdmin);
router.patch("/partnerships/:id/approve", partnerships.approve);
router.patch("/partnerships/:id/reject", partnerships.reject);

export default router;
