import db from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const create = asyncHandler(async (req, res) => {
  const enquiry = await db.Enquiry.create(req.body);
  res.status(201).json({ data: enquiry });
});

export const listAdmin = asyncHandler(async (req, res) => {
  const enquiries = await db.Enquiry.findAll({
    order: [["createdAt", "DESC"]],
  });
  res.json({ data: enquiries });
});

export const update = asyncHandler(async (req, res) => {
  const e = await db.Enquiry.findByPk(req.params.id);
  if (!e) return res.status(404).json({ message: "Not found" });
  await e.update(req.body);
  res.json({ data: e });
});
