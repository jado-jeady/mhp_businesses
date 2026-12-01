import db from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listPublic = asyncHandler(async (req, res) => {
  const hospitals = await db.Institution.findAll({
    where: { status: "active" },
    order: [["name", "ASC"]],
  });
  res.json({ data: hospitals });
});

export const listAdmin = asyncHandler(async (req, res) => {
  const hospitals = await db.Institution.findAll({
    order: [["createdAt", "DESC"]],
  });
  res.json({ data: hospitals });
});

export const getOne = asyncHandler(async (req, res) => {
  const hospital = await db.Institution.findByPk(req.params.id, {
    include: [
      {
        model: db.Doctor,
        as: "doctors",
        include: [
          {
            model: db.User,
            as: "user",
            attributes: ["fullName", "email", "phone"],
          },
        ],
      },
    ],
  });
  if (!hospital) return res.status(404).json({ message: "Not found" });
  res.json({ data: hospital });
});

export const create = asyncHandler(async (req, res) => {
  const hospital = await db.Institution.create(req.body);
  res.status(201).json({ data: hospital });
});

export const update = asyncHandler(async (req, res) => {
  const hospital = await db.Institution.findByPk(req.params.id);
  if (!hospital) return res.status(404).json({ message: "Not found" });
  await hospital.update(req.body);
  res.json({ data: hospital });
});

export const remove = asyncHandler(async (req, res) => {
  const hospital = await db.Institution.findByPk(req.params.id);
  if (!hospital) return res.status(404).json({ message: "Not found" });
  await hospital.destroy();
  res.json({ message: "Deleted" });
});
