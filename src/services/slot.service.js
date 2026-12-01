import db from "../models/index.js";
import { Op } from "sequelize";

export const generateSlots = async (doctorId, date) => {
  const dow = new Date(date).getDay();
  const avail = await db.DoctorAvailability.findOne({
    where: { doctorId, dayOfWeek: dow },
  });
  if (!avail) return [];

  const taken = await db.Appointment.findAll({
    where: {
      doctorId,
      appointmentDate: date,
      status: { [Op.in]: ["pending", "confirmed"] },
    },
    attributes: ["startTime"],
  });
  const takenSet = new Set(taken.map((a) => a.startTime));

  const slots = [];
  const [sh, sm] = avail.startTime.split(":").map(Number);
  const [eh, em] = avail.endTime.split(":").map(Number);
  let cursor = sh * 60 + sm;
  const end = eh * 60 + em;
  const step = avail.slotDurationMinutes;

  while (cursor + step <= end) {
    const h = String(Math.floor(cursor / 60)).padStart(2, "0");
    const m = String(cursor % 60).padStart(2, "0");
    const startTime = `${h}:${m}:00`;
    const h2 = String(Math.floor((cursor + step) / 60)).padStart(2, "0");
    const m2 = String((cursor + step) % 60).padStart(2, "0");
    slots.push({
      startTime,
      endTime: `${h2}:${m2}:00`,
      available: !takenSet.has(startTime),
    });
    cursor += step;
  }
  return slots;
};
