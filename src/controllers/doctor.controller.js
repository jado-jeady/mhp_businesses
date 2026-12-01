import bcrypt from "bcryptjs";
import db from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateSlots } from "../services/slot.service.js";

const doctorInclude = [
  {
    model: db.User,
    as: "user",
    attributes: ["id", "fullName", "email", "phone", "status"],
  },
  { model: db.Institution, as: "hospital", attributes: ["id", "name", "type"] },
];

export const listPublic = asyncHandler(async (req, res) => {
  const where = { isAvailable: true };
  if (req.query.hospitalId) where.hospitalId = req.query.hospitalId;
  if (req.query.specialty) where.specialty = req.query.specialty;
  const doctors = await db.Doctor.findAll({
    where,
    include: doctorInclude,
    order: [["createdAt", "DESC"]],
  });
  res.json({ data: doctors });
});

export const listAdmin = asyncHandler(async (req, res) => {
  const doctors = await db.Doctor.findAll({
    include: doctorInclude,
    order: [["createdAt", "DESC"]],
  });
  res.json({ data: doctors });
});

export const getOne = asyncHandler(async (req, res) => {
  const doctor = await db.Doctor.findByPk(req.params.id, {
    include: [
      ...doctorInclude,
      { model: db.DoctorAvailability, as: "availabilities" },
    ],
  });
  if (!doctor) return res.status(404).json({ message: "Not found" });
  res.json({ data: doctor });
});

export const getSlots = asyncHandler(async (req, res) => {
  const { date } = req.query;
  if (!date)
    return res.status(400).json({ message: "date required (YYYY-MM-DD)" });
  const slots = await generateSlots(req.params.id, date);
  res.json({ data: slots });
});

// Creates User + Doctor together
export const create = asyncHandler(async (req, res) => {
  const {
    fullName,
    email,
    phone,
    password,
    specialty,
    licenseNumber,
    bio,
    photoUrl,
    consultationFee,
    hospitalId,
    availabilities = [],
  } = req.body;

  const exists = await db.User.findOne({ where: { email } });
  if (exists)
    return res.status(409).json({ message: "Email already registered" });

  const result = await db.sequelize.transaction(async (t) => {
    const user = await db.User.create(
      {
        fullName,
        email,
        phone,
        passwordHash: await bcrypt.hash(password || "Doctor@12345", 10),
        role: "doctor",
        isVerified: true,
      },
      { transaction: t },
    );

    const doctor = await db.Doctor.create(
      {
        userId: user.id,
        hospitalId: hospitalId || null,
        specialty,
        licenseNumber,
        bio,
        photoUrl,
        consultationFee: consultationFee || 0,
      },
      { transaction: t },
    );

    if (availabilities.length) {
      await db.DoctorAvailability.bulkCreate(
        availabilities.map((a) => ({ ...a, doctorId: doctor.id })),
        { transaction: t },
      );
    }
    return doctor;
  });

  const doctor = await db.Doctor.findByPk(result.id, {
    include: doctorInclude,
  });
  res.status(201).json({ data: doctor });
});

export const update = asyncHandler(async (req, res) => {
  const doctor = await db.Doctor.findByPk(req.params.id);
  if (!doctor) return res.status(404).json({ message: "Not found" });
  const { fullName, email, phone, availabilities, ...rest } = req.body;

  await db.sequelize.transaction(async (t) => {
    await doctor.update(rest, { transaction: t });
    if (fullName || email || phone) {
      await db.User.update(
        {
          ...(fullName && { fullName }),
          ...(email && { email }),
          ...(phone && { phone }),
        },
        { where: { id: doctor.userId }, transaction: t },
      );
    }
    if (Array.isArray(availabilities)) {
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
    }
  });

  res.json({
    data: await db.Doctor.findByPk(doctor.id, { include: doctorInclude }),
  });
});

export const remove = asyncHandler(async (req, res) => {
  const doctor = await db.Doctor.findByPk(req.params.id);
  if (!doctor) return res.status(404).json({ message: "Not found" });
  await db.sequelize.transaction(async (t) => {
    await doctor.destroy({ transaction: t });
    await db.User.destroy({ where: { id: doctor.userId }, transaction: t });
  });
  res.json({ message: "Deleted" });
});
