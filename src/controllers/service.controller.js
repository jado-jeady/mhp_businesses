import db from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const listPublic = asyncHandler(async (req, res) => {
  const services = await db.Service.findAll({
    where: { isPublished: true },
    order: [
      ["sortOrder", "ASC"],
      ["createdAt", "ASC"],
    ],
  });
  res.json({ data: services });
});

export const getBySlug = asyncHandler(async (req, res) => {
  const service = await db.Service.findOne({
    where: { slug: req.params.slug, isPublished: true },
  });
  if (!service) return res.status(404).json({ message: "Service not found" });
  res.json({ data: service });
});

export const registerForService = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const service = await db.Service.findOne({
    where: { slug, isPublished: true },
  });
  if (!service) return res.status(404).json({ message: "Service not found" });
  if (!service.requiresRegistration)
    return res
      .status(400)
      .json({ message: "This service does not accept registrations" });
  if (
    service.registrationDeadline &&
    new Date(service.registrationDeadline) < new Date()
  ) {
    return res
      .status(400)
      .json({ message: "Registration deadline has passed" });
  }

  const registration = await db.ServiceRegistration.create({
    ...req.body,
    serviceId: service.id,
  });

  // Fire-and-forget email
  import("../services/notifier.js").then(({ notifyRegistration }) =>
    notifyRegistration(registration, service).catch(console.error),
  );

  res.status(201).json({ data: registration });
});

export const listAdmin = asyncHandler(async (req, res) => {
  const services = await db.Service.findAll({ order: [["createdAt", "DESC"]] });
  res.json({ data: services });
});

export const getOneAdmin = asyncHandler(async (req, res) => {
  const service = await db.Service.findByPk(req.params.id, {
    include: [{ model: db.ServiceRegistration, as: "registrations" }],
  });
  if (!service) return res.status(404).json({ message: "Not found" });
  res.json({ data: service });
});

export const create = asyncHandler(async (req, res) => {
  const { title, ...rest } = req.body;
  const service = await db.Service.create({
    ...rest,
    title,
    slug: slugify(title),
  });
  res.status(201).json({ data: service });
});

export const update = asyncHandler(async (req, res) => {
  const service = await db.Service.findByPk(req.params.id);
  if (!service) return res.status(404).json({ message: "Not found" });
  const { title, ...rest } = req.body;
  if (title) {
    rest.title = title;
    rest.slug = slugify(title);
  }
  await service.update(rest);
  res.json({ data: service });
});

export const togglePublish = asyncHandler(async (req, res) => {
  const service = await db.Service.findByPk(req.params.id);
  if (!service) return res.status(404).json({ message: "Not found" });
  await service.update({ isPublished: !service.isPublished });
  res.json({ data: service });
});

export const remove = asyncHandler(async (req, res) => {
  const service = await db.Service.findByPk(req.params.id);
  if (!service) return res.status(404).json({ message: "Not found" });
  await service.destroy();
  res.json({ message: "Deleted" });
});

// Admin — view/update registrations
export const listRegistrations = asyncHandler(async (req, res) => {
  const regs = await db.ServiceRegistration.findAll({
    where: { serviceId: req.params.id },
    order: [["createdAt", "DESC"]],
  });
  res.json({ data: regs });
});

export const updateRegistrationStatus = asyncHandler(async (req, res) => {
  const reg = await db.ServiceRegistration.findByPk(req.params.id);
  if (!reg) return res.status(404).json({ message: "Not found" });
  await reg.update({ status: req.body.status });
  res.json({ data: reg });
});
