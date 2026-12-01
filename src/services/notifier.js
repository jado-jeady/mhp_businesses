import { sendMail } from "../utils/mailer.js";
import db from "../models/index.js";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const notifyBooking = async (appointment) => {
  const doctor = await db.Doctor.findByPk(appointment.doctorId, {
    include: [{ model: db.User, as: "user", attributes: ["fullName"] }],
  });
  const email = appointment.patientId
    ? (await db.User.findByPk(appointment.patientId))?.email
    : appointment.guestEmail;

  if (!email) return;

  await sendMail({
    to: email,
    subject: `Appointment Confirmed — ${appointment.reference}`,
    html: `
      <h2>Hi ${appointment.guestName || "there"},</h2>
      <p>Your appointment with <strong>Dr. ${doctor?.user?.fullName || "our doctor"}</strong> is booked.</p>
      <ul>
        <li><strong>Reference:</strong> ${appointment.reference}</li>
        <li><strong>Date:</strong> ${formatDate(appointment.appointmentDate)}</li>
        <li><strong>Time:</strong> ${appointment.startTime} – ${appointment.endTime}</li>
      </ul>
      <p>Track status at: <a href="${process.env.CLIENT_URL}/appointment/${appointment.reference}">${process.env.CLIENT_URL}/appointment/${appointment.reference}</a></p>
      <p>— Medical Healthcare Partners</p>
    `,
  });
};

export const notifyStatusChange = async (appointment, newStatus) => {
  const email = appointment.patientId
    ? (await db.User.findByPk(appointment.patientId))?.email
    : appointment.guestEmail;
  if (!email) return;
  await sendMail({
    to: email,
    subject: `Appointment ${appointment.reference} — ${newStatus}`,
    html: `<p>Your appointment <strong>${appointment.reference}</strong> status is now <strong>${newStatus}</strong>.</p>`,
  });
};
