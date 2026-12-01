import { Op } from "sequelize";
import db from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateReference } from "../utils/reference.js";
import { notifyBooking, notifyStatusChange } from "../services/notifier.js";

const include = [
  {
    model: db.Doctor,
    as: "doctor",
    include: [
      { model: db.User, as: "user", attributes: ["fullName", "email"] },
      { model: db.Institution, as: "hospital", attributes: ["id", "name"] },
    ],
  },
  { model: db.Service, as: "service", attributes: ["id", "title"] },
];

export const create = asyncHandler(async (req, res) => {
  const {
    doctorId,
    serviceId,
    appointmentDate,
    startTime,
    notes,
    fullName,
    phone,
    email,
  } = req.body;

  if (!req.user && (!fullName || !phone || !email)) {
    return res
      .status(422)
      .json({
        message: "Name, phone, and email are required for guest booking",
      });
  }

  const doctor = await db.Doctor.findByPk(doctorId);
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });

  // Check clash
  const clash = await db.Appointment.findOne({
    where: {
      doctorId,
      appointmentDate,
      startTime,
      status: { [Op.in]: ["pending", "confirmed"] },
    },
  });
  if (clash)
    return res.status(409).json({ message: "This slot is already booked" });

  // Compute endTime from doctor's availability slot duration
  const dow = new Date(appointmentDate).getDay();
  const avail = await db.DoctorAvailability.findOne({
    where: { doctorId, dayOfWeek: dow },
  });
  if (!avail)
    return res.status(400).json({ message: "Doctor not available that day" });

  const [sh, sm] = startTime.split(":").map(Number);
  const endMinutes = sh * 60 + sm + avail.slotDurationMinutes;
  const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}:00`;

  const appointment = await db.Appointment.create({
    reference: generateReference(),
    patientId: req.user?.id || null,
    guestName: req.user?.fullName || fullName,
    guestPhone: req.user?.phone || phone,
    guestEmail: req.user?.email || email,
    doctorId,
    hospitalId: doctor.hospitalId,
    serviceId: serviceId || null,
    appointmentDate,
    startTime,
    endTime,
    notes,
    createdBy: req.user
      ? req.user.role === "employee"
        ? "employee"
        : "patient"
      : "guest",
  });

  notifyBooking(appointment).catch(console.error);
  res.status(201).json({ data: appointment });
});

export const getByReference = asyncHandler(async (req, res) => {
  const appointment = await db.Appointment.findOne({
    where: { reference: req.params.reference },
    include,
    attributes: { exclude: ["guestPhone", "guestEmail"] },
  });
  if (!appointment) return res.status(404).json({ message: "Not found" });
  res.json({ data: appointment });
});

export const listMine = asyncHandler(async (req, res) => {
  const appointments = await db.Appointment.findAll({
    where: { patientId: req.user.id },
    include,
    order: [
      ["appointmentDate", "DESC"],
      ["startTime", "DESC"],
    ],
  });
  res.json({ data: appointments });
});

export const listAdmin = asyncHandler(async (req, res) => {
  const where = {};
  if (req.query.status) where.status = req.query.status;
  if (req.query.doctorId) where.doctorId = req.query.doctorId;
  if (req.query.date) where.appointmentDate = req.query.date;

  const appointments = await db.Appointment.findAll({
    where,
    include,
    order: [
      ["appointmentDate", "DESC"],
      ["startTime", "DESC"],
    ],
  });
  res.json({ data: appointments });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const appointment = await db.Appointment.findByPk(req.params.id);
  if (!appointment) return res.status(404).json({ message: "Not found" });
  await appointment.update({ status });
  notifyStatusChange(appointment, status).catch(console.error);
  res.json({ data: appointment });
});
