import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { prisma } from "./prisma.js";

export type JwtPayload = { sub: string; role: "USER" | "ADMIN" };

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

export function signToken(payload: JwtPayload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function requireAuth(requiredRole?: "ADMIN") {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const header = req.headers.authorization || "";
      const token = header.startsWith("Bearer ") ? header.slice(7) : "";
      if (!token) return res.status(401).json({ ok: false, message: "Missing token" });

      const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
      (req as any).user = decoded;

      if (requiredRole === "ADMIN" && decoded.role !== "ADMIN") {
        return res.status(403).json({ ok: false, message: "Forbidden" });
      }
      return next();
    } catch {
      return res.status(401).json({ ok: false, message: "Invalid token" });
    }
  };
}

export async function ensureAdminSeed() {
  const email = process.env.ADMIN_EMAIL;
  const pass = process.env.ADMIN_PASSWORD;
  if (!email || !pass) return;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return;

  const bcrypt = await import("bcryptjs");
  const passwordHash = await bcrypt.hash(pass, 10);
  await prisma.user.create({ data: { email, passwordHash, role: "ADMIN" } });
  console.log("[seed] Admin created:", email);
}
