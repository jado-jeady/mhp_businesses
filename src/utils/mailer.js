import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === "true",
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

transporter.verify((err) => {
  if (err) console.error("❌ SMTP connection failed:", err.message);
  else console.log("✅ SMTP ready to send");
});

export const sendMail = async ({ to, subject, html, replyTo }) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to,
      subject,
      html,
      replyTo,
    });
    console.log(`📧 Sent "${subject}" → ${to} (${info.messageId})`);
    return info;
  } catch (err) {
    console.error(`❌ Failed to send "${subject}" → ${to}:`, err.message);
    throw err;
  }
};

/* ---------- Email templates ---------- */

const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif;color:#1f2937;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;max-width:600px;">
        <tr>
          <td style="background:linear-gradient(135deg,#1d4ed8,#1e3a8a);padding:24px 32px;">
            <h1 style="color:#ffffff;margin:0;font-size:18px;font-weight:700;">Medical Healthcare Partners</h1>
            <p style="color:#bfdbfe;margin:4px 0 0;font-size:12px;">Quality care, right at your fingertips</p>
          </td>
        </tr>
        <tr><td style="padding:32px;">${content}</td></tr>
        <tr>
          <td style="background:#f9fafb;padding:20px 32px;text-align:center;font-size:11px;color:#6b7280;">
            © ${new Date().getFullYear()} Medical Healthcare Partners Ltd.<br>
            Remera, Gasabo, Kigali, Rwanda • support@medicalpartners.rw
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

const ctaButton = (label, href) => `
  <div style="text-align:center;margin:24px 0;">
    <a href="${href}" style="display:inline-block;background:#1d4ed8;color:#ffffff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">
      ${label}
    </a>
  </div>`;

export const emailTemplates = {
  bookingCreated: (a) => ({
    subject: `Appointment Booked — ${a.reference}`,
    html: baseTemplate(`
      <h2 style="color:#1f2937;margin:0 0 12px;">Hi ${a.guestName || "there"},</h2>
      <p style="color:#4b5563;line-height:1.6;">Your appointment has been <strong>booked successfully</strong>. We're waiting for the doctor to confirm — you'll get another email when it's confirmed.</p>
      <div style="background:#eff6ff;border-left:4px solid #1d4ed8;padding:16px;border-radius:8px;margin:20px 0;">
        <p style="margin:0;font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:1px;">Reference</p>
        <p style="margin:4px 0 12px;font-size:20px;font-weight:bold;color:#1d4ed8;font-family:monospace;">${a.reference}</p>
        <p style="margin:8px 0;font-size:14px;"><strong>Doctor:</strong> Dr. ${a.doctor?.user?.fullName || "—"}</p>
        <p style="margin:8px 0;font-size:14px;"><strong>Date:</strong> ${a.appointmentDate}</p>
        <p style="margin:8px 0;font-size:14px;"><strong>Time:</strong> ${a.startTime?.slice(0, 5)} – ${a.endTime?.slice(0, 5)}</p>
      </div>
      ${ctaButton("Track Appointment", `${process.env.CLIENT_URL}/track`)}
      <p style="color:#6b7280;font-size:12px;line-height:1.6;">Keep your reference handy. You can use it any time to check status.</p>
    `),
  }),

  bookingConfirmed: (a) => ({
    subject: `✅ Appointment Confirmed — ${a.reference}`,
    html: baseTemplate(`
      <h2 style="color:#059669;margin:0 0 12px;">Your appointment is confirmed!</h2>
      <p style="color:#4b5563;line-height:1.6;">Great news — your appointment with <strong>Dr. ${a.doctor?.user?.fullName}</strong> has been confirmed.</p>
      <div style="background:#ecfdf5;border-left:4px solid #10b981;padding:16px;border-radius:8px;margin:20px 0;">
        <p style="margin:4px 0;font-size:14px;"><strong>Reference:</strong> <span style="font-family:monospace;">${a.reference}</span></p>
        <p style="margin:8px 0;font-size:14px;"><strong>Date:</strong> ${a.appointmentDate}</p>
        <p style="margin:8px 0;font-size:14px;"><strong>Time:</strong> ${a.startTime?.slice(0, 5)} – ${a.endTime?.slice(0, 5)}</p>
        <p style="margin:8px 0;font-size:14px;"><strong>Location:</strong> ${a.doctor?.hospital?.name || "Private practice"}</p>
      </div>
      <p style="color:#4b5563;">Please arrive 10 minutes early. Bring a valid ID and your insurance card if applicable.</p>
      ${ctaButton("View Appointment", `${process.env.CLIENT_URL}/track`)}
    `),
  }),

  bookingCancelled: (a) => ({
    subject: `Appointment Cancelled — ${a.reference}`,
    html: baseTemplate(`
      <h2 style="color:#dc2626;margin:0 0 12px;">Appointment Cancelled</h2>
      <p style="color:#4b5563;line-height:1.6;">Your appointment <strong>${a.reference}</strong> scheduled for ${a.appointmentDate} at ${a.startTime?.slice(0, 5)} has been cancelled.</p>
      <p style="color:#4b5563;line-height:1.6;">If this wasn't expected or you'd like to rebook, please contact us or book a new appointment.</p>
      ${ctaButton("Book Another Appointment", `${process.env.CLIENT_URL}/book`)}
    `),
  }),

  bookingCompleted: (a) => ({
    subject: `Thank you for visiting — ${a.reference}`,
    html: baseTemplate(`
      <h2 style="color:#1f2937;margin:0 0 12px;">Thanks for choosing us!</h2>
      <p style="color:#4b5563;line-height:1.6;">We hope your visit with Dr. ${a.doctor?.user?.fullName} went well.</p>
      <p style="color:#4b5563;line-height:1.6;">If you have a moment, we'd love your feedback — it helps us improve care for everyone.</p>
      ${ctaButton("Book Another Appointment", `${process.env.CLIENT_URL}/book`)}
    `),
  }),

  registrationReceived: (reg, service) => ({
    subject: `Registration Received — ${service.title}`,
    html: baseTemplate(`
      <h2 style="color:#1f2937;margin:0 0 12px;">Hi ${reg.fullName},</h2>
      <p style="color:#4b5563;line-height:1.6;">Thank you for registering for <strong>${service.title}</strong>. We've received your details and our team will reach out soon with next steps.</p>
      <div style="background:#eff6ff;border-left:4px solid #1d4ed8;padding:16px;border-radius:8px;margin:20px 0;">
        <p style="margin:4px 0;font-size:14px;"><strong>Service:</strong> ${service.title}</p>
        ${service.startDate ? `<p style="margin:8px 0;font-size:14px;"><strong>Starts:</strong> ${service.startDate}</p>` : ""}
        ${service.endDate ? `<p style="margin:8px 0;font-size:14px;"><strong>Ends:</strong> ${service.endDate}</p>` : ""}
      </div>
      ${ctaButton("View Service", `${process.env.CLIENT_URL}/services/${service.slug}`)}
    `),
  }),

  adminNewBooking: (a) => ({
    subject: `🔔 New Booking — ${a.reference}`,
    html: baseTemplate(`
      <h2 style="color:#1f2937;margin:0 0 12px;">New appointment booked</h2>
      <p style="color:#4b5563;">A new appointment has been booked on the platform.</p>
      <div style="background:#eff6ff;padding:16px;border-radius:8px;margin:20px 0;">
        <p style="margin:4px 0;font-size:14px;"><strong>Ref:</strong> ${a.reference}</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Patient:</strong> ${a.guestName} (${a.guestPhone} / ${a.guestEmail})</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Doctor:</strong> Dr. ${a.doctor?.user?.fullName}</p>
        <p style="margin:4px 0;font-size:14px;"><strong>When:</strong> ${a.appointmentDate} @ ${a.startTime?.slice(0, 5)}</p>
      </div>
      ${ctaButton("Open Admin Panel", `${process.env.ADMIN_URL}/appointments`)}
    `),
  }),
};
