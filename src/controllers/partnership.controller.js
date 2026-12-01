import db from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const create = asyncHandler(async (req, res) => {
  const request = await db.PartnershipRequest.create(req.body);
  res.status(201).json({ data: request });
});

export const listAdmin = asyncHandler(async (req, res) => {
  const requests = await db.PartnershipRequest.findAll({
    order: [["createdAt", "DESC"]],
  });
  res.json({ data: requests });
});

export const approve = asyncHandler(async (req, res) => {
  const request = await db.PartnershipRequest.findByPk(req.params.id);
  if (!request) return res.status(404).json({ message: "Not found" });

  const result = await db.sequelize.transaction(async (t) => {
    await request.update({ status: "approved" }, { transaction: t });
    const hospital = await db.Institution.create(
      {
        name: request.hospitalName,
        type: "hospital",
        contactEmail: request.email,
        contactPhone: request.phone,
        status: "active",
      },
      { transaction: t },
    );
    return hospital;
  });

  res.json({ data: { request, hospital: result } });
});

export const reject = asyncHandler(async (req, res) => {
  const request = await db.PartnershipRequest.findByPk(req.params.id);
  if (!request) return res.status(404).json({ message: "Not found" });
  await request.update({ status: "rejected" });
  res.json({ data: request });
});
