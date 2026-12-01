import { verifyAccess } from "../utils/jwt.js";
import db from "../models/index.js";

export const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer "))
      return res.status(401).json({ message: "Unauthorized" });
    const payload = verifyAccess(header.slice(7));
    const user = await db.User.findByPk(payload.sub);
    if (!user || user.status !== "active")
      return res.status(401).json({ message: "Unauthorized" });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

// For guest booking — attach user if present, but never block
export const optionalAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (header?.startsWith("Bearer ")) {
      const payload = verifyAccess(header.slice(7));
      const user = await db.User.findByPk(payload.sub);
      if (user && user.status === "active") req.user = user;
    }
  } catch {
    /* ignore */
  }
  next();
};
