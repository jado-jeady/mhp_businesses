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

export const listAdmin = asyncHandler(async (req, res) => {
  const services = await db.Service.findAll({ order: [["createdAt", "DESC"]] });
  res.json({ data: services });
});

export const create = asyncHandler(async (req, res) => {
  const { title, description, icon, category, isPublished, sortOrder } =
    req.body;
  const service = await db.Service.create({
    title,
    description,
    icon,
    category,
    slug: slugify(title),
    isPublished: !!isPublished,
    sortOrder: sortOrder || 0,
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
