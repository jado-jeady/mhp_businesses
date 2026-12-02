import { sendMail, emailTemplates } from "../utils/mailer.js";
import db from "../models/index.js";

const loadAppointment = (id) =>
  db.Appointment.findByPk(id, {
    include: [
      {
        model: db.Doctor,
        as: "doctor",
        include: [
          { model: db.User, as: "user", attributes: ["fullName", "email"] },
          { model: db.Institution, as: "hospital", attributes: ["name"] },
        ],
      },
      { model: db.Service, as: "service", attributes: ["title"] },
    ],
  });

const recipientOf = async (appointment) => {
  if (appointment.patientId) {
    const u = await db.User.findByPk(appointment.patientId);
    return u?.email;
  }
  return appointment.guestEmail;
};

/** Fired after a booking is created */
export const notifyBooking = async (appointment) => {
  const full = await loadAppointment(appointment.id);
  const email = await recipientOf(appointment);
  if (email) {
    const tpl = emailTemplates.bookingCreated(full);
    sendMail({ to: email, ...tpl }).catch(console.error);
  }
  // Notify admin too
  if (process.env.ADMIN_NOTIFICATION_EMAIL) {
    const tpl = emailTemplates.adminNewBooking(full);
    sendMail({ to: process.env.ADMIN_NOTIFICATION_EMAIL, ...tpl }).catch(
      console.error,
    );
  }
};

/** Fired when admin changes appointment status */
export const notifyStatusChange = async (appointment, newStatus) => {
  const full = await loadAppointment(appointment.id);
  const email = await recipientOf(appointment);
  if (!email) return;

  const map = {
    confirmed: emailTemplates.bookingConfirmed,
    cancelled: emailTemplates.bookingCancelled,
    completed: emailTemplates.bookingCompleted,
  };

  const tpl = map[newStatus];
  if (!tpl) return; // pending / no_show → silent

  sendMail({ to: email, ...tpl(full) }).catch(console.error);
};

/** Fired when someone registers for a campaign service */
export const notifyRegistration = async (registration, service) => {
  const tpl = emailTemplates.registrationReceived(registration, service);
  sendMail({ to: registration.email, ...tpl }).catch(console.error);

  if (process.env.ADMIN_NOTIFICATION_EMAIL) {
    sendMail({
      to: process.env.ADMIN_NOTIFICATION_EMAIL,
      subject: `New registration — ${service.title}`,
      html: `<p>${registration.fullName} (${registration.email}, ${registration.phone}) registered for <strong>${service.title}</strong>.</p>`,
    }).catch(console.error);
  }
};
