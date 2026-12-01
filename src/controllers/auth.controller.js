import bcrypt from "bcryptjs";
import db from "../models/index.js";
import { signAccess, signRefresh, verifyRefresh } from "../utils/jwt.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password } = req.body;
  const exists = await db.User.findOne({ where: { email } });
  if (exists)
    return res.status(409).json({ message: "Email already registered" });

  const user = await db.User.create({
    fullName,
    email,
    phone,
    passwordHash: await bcrypt.hash(password, 10),
    role: "patient",
  });

  // Link past guest bookings with same email
  await db.Appointment.update(
    { patientId: user.id },
    { where: { patientId: null, guestEmail: email } },
  );

  const tokens = {
    accessToken: signAccess({ sub: user.id, role: user.role }),
    refreshToken: signRefresh({ sub: user.id }),
  };
  res.status(201).json({ user: sanitize(user), ...tokens });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await db.User.findOne({ where: { email } });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });
  if (user.status !== "active")
    return res.status(403).json({ message: "Account suspended" });

  const tokens = {
    accessToken: signAccess({ sub: user.id, role: user.role }),
    refreshToken: signRefresh({ sub: user.id }),
  };
  res.json({ user: sanitize(user), ...tokens });
});

export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken)
    return res.status(401).json({ message: "No refresh token" });
  const payload = verifyRefresh(refreshToken);
  const user = await db.User.findByPk(payload.sub);
  if (!user) return res.status(401).json({ message: "Invalid user" });
  res.json({ accessToken: signAccess({ sub: user.id, role: user.role }) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: sanitize(req.user) });
});

const sanitize = (u) => ({
  id: u.id,
  fullName: u.fullName,
  email: u.email,
  phone: u.phone,
  role: u.role,
  status: u.status,
});
