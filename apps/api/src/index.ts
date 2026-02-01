import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "./lib/prisma.js";
import { ensureAdminSeed, requireAuth, signToken } from "./lib/auth.js";

const app = express();
app.use(express.json({ limit: "10mb" }));

const corsOrigins = [process.env.CORS_ORIGIN_SITE, process.env.CORS_ORIGIN_ADMIN].filter(Boolean) as string[];
app.use(cors({ origin: corsOrigins.length ? corsOrigins : true, credentials: true }));

app.get("/health", (_req, res) => res.json({ ok: true }));

/** AUTH **/
app.post("/auth/login", async (req, res) => {
  const body = z.object({ email: z.string().email(), password: z.string().min(6) }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ ok: false, message: "Invalid body" });

  const user = await prisma.user.findUnique({ where: { email: body.data.email } });
  if (!user) return res.status(401).json({ ok: false, message: "Invalid credentials" });

  const ok = await bcrypt.compare(body.data.password, user.passwordHash);
  if (!ok) return res.status(401).json({ ok: false, message: "Invalid credentials" });

  const token = signToken({ sub: user.id, role: user.role });
  return res.json({ ok: true, token, role: user.role });
});

app.post("/auth/register", async (req, res) => {
  const body = z.object({ email: z.string().email(), password: z.string().min(6) }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ ok: false, message: "Invalid body" });

  const exists = await prisma.user.findUnique({ where: { email: body.data.email } });
  if (exists) return res.status(409).json({ ok: false, message: "Email exists" });

  const passwordHash = await bcrypt.hash(body.data.password, 10);
  const user = await prisma.user.create({ data: { email: body.data.email, passwordHash, role: "USER" } });
  const token = signToken({ sub: user.id, role: user.role });
  return res.json({ ok: true, token, role: user.role });
});

app.get("/me", requireAuth(), async (req, res) => {
  const userId = (req as any).user.sub as string;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, role: true } });
  return res.json({ ok: true, user });
});

/** PUBLIC DATA **/
app.get("/public/site-settings", async (_req, res) => {
  const s = await prisma.siteSettings.findUnique({ where: { id: "singleton" } });
  return res.json({ ok: true, settings: s });
});

app.get("/public/courses", async (_req, res) => {
  const courses = await prisma.course.findMany({ orderBy: { order: "asc" } });
  return res.json({ ok: true, courses });
});

app.get("/public/courses/:slug", async (req, res) => {
  const slug = req.params.slug;
  const course = await prisma.course.findUnique({
    where: { slug },
    include: { lessons: { orderBy: { order: "asc" } } },
  });
  if (!course) return res.status(404).json({ ok: false, message: "Not found" });
  return res.json({ ok: true, course });
});

/** ACCESS CONTROL **/
app.get("/access/course/:courseId", requireAuth(), async (req, res) => {
  const userId = (req as any).user.sub as string;
  const courseId = req.params.courseId;

  const now = new Date();
  const purchase = await prisma.purchase.findFirst({
    where: { userId, courseId, status: "active", startsAt: { lte: now }, endsAt: { gt: now } },
  });
  return res.json({ ok: true, hasAccess: !!purchase, endsAt: purchase?.endsAt ?? null });
});

/** ACTIVATION CODES (replace payment for now) **/
app.post("/activate", requireAuth(), async (req, res) => {
  const userId = (req as any).user.sub as string;
  const body = z.object({ code: z.string().min(1) }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ ok: false, message: "Missing code" });

  const clean = body.data.code.trim();
  const code = await prisma.activationCode.findUnique({ where: { code: clean } });
  if (!code || !code.active) return res.status(404).json({ ok: false, message: "Invalid code" });

  if (code.expiresAt && code.expiresAt.getTime() <= Date.now())
    return res.status(410).json({ ok: false, message: "Code expired" });

  if (code.uses >= code.maxUses) return res.status(409).json({ ok: false, message: "Code already used" });

  const startsAt = new Date();
  const endsAt = new Date(startsAt.getTime() + code.durationDays * 24 * 60 * 60 * 1000);

  await prisma.$transaction([
    prisma.activationCode.update({ where: { id: code.id }, data: { uses: { increment: 1 } } }),
    prisma.purchase.create({ data: { userId, courseId: code.courseId, startsAt, endsAt, status: "active" } }),
  ]);

  return res.json({ ok: true, courseId: code.courseId, endsAt });
});

/** ADMIN CRUD **/
app.get("/admin/courses", requireAuth("ADMIN"), async (_req, res) => {
  const courses = await prisma.course.findMany({ orderBy: { order: "asc" } });
  return res.json({ ok: true, courses });
});

app.post("/admin/courses", requireAuth("ADMIN"), async (req, res) => {
  const body = z.object({
    slug: z.string().min(2),
    titleAr: z.string().min(1),
    titleEn: z.string().optional().nullable(),
    shortAr: z.string().optional().nullable(),
    shortEn: z.string().optional().nullable(),
    priceIQD: z.number().int().nonnegative().optional(),
    coverImage: z.string().url().optional().nullable(),
    order: z.number().int().optional(),
  }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ ok: false, message: "Invalid body", issues: body.error.issues });

  const c = await prisma.course.create({ data: { ...body.data, priceIQD: body.data.priceIQD ?? 0, order: body.data.order ?? 1 } as any });
  return res.json({ ok: true, course: c });
});

app.put("/admin/courses/:id", requireAuth("ADMIN"), async (req, res) => {
  const id = req.params.id;
  const body = z.object({
    slug: z.string().min(2).optional(),
    titleAr: z.string().min(1).optional(),
    titleEn: z.string().optional().nullable(),
    shortAr: z.string().optional().nullable(),
    shortEn: z.string().optional().nullable(),
    priceIQD: z.number().int().nonnegative().optional(),
    coverImage: z.string().url().optional().nullable(),
    order: z.number().int().optional(),
  }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ ok: false, message: "Invalid body" });

  const c = await prisma.course.update({ where: { id }, data: body.data as any });
  return res.json({ ok: true, course: c });
});

app.delete("/admin/courses/:id", requireAuth("ADMIN"), async (req, res) => {
  await prisma.course.delete({ where: { id: req.params.id } });
  return res.json({ ok: true });
});

app.get("/admin/lessons", requireAuth("ADMIN"), async (req, res) => {
  const courseId = String(req.query.courseId || "");
  const lessons = await prisma.lesson.findMany({
    where: courseId ? { courseId } : {},
    orderBy: [{ courseId: "asc" }, { order: "asc" }],
  });
  return res.json({ ok: true, lessons });
});

app.post("/admin/lessons", requireAuth("ADMIN"), async (req, res) => {
  const body = z.object({
    courseId: z.string().min(1),
    order: z.number().int().optional(),
    titleAr: z.string().min(1),
    titleEn: z.string().optional().nullable(),
    bunnyVideoId: z.string().optional().nullable(),
    videoUrl: z.string().url().optional().nullable(),
    freePreview: z.boolean().optional(),
  }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ ok: false, message: "Invalid body" });

  const lesson = await prisma.lesson.create({ data: { ...body.data, order: body.data.order ?? 1, freePreview: body.data.freePreview ?? false } as any });
  return res.json({ ok: true, lesson });
});

app.put("/admin/lessons/:id", requireAuth("ADMIN"), async (req, res) => {
  const id = req.params.id;
  const body = z.object({
    order: z.number().int().optional(),
    titleAr: z.string().min(1).optional(),
    titleEn: z.string().optional().nullable(),
    bunnyVideoId: z.string().optional().nullable(),
    videoUrl: z.string().url().optional().nullable(),
    freePreview: z.boolean().optional(),
  }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ ok: false, message: "Invalid body" });

  const lesson = await prisma.lesson.update({ where: { id }, data: body.data as any });
  return res.json({ ok: true, lesson });
});

app.delete("/admin/lessons/:id", requireAuth("ADMIN"), async (req, res) => {
  await prisma.lesson.delete({ where: { id: req.params.id } });
  return res.json({ ok: true });
});

app.get("/admin/site-settings", requireAuth("ADMIN"), async (_req, res) => {
  const s = await prisma.siteSettings.findUnique({ where: { id: "singleton" } });
  return res.json({ ok: true, settings: s });
});

app.put("/admin/site-settings", requireAuth("ADMIN"), async (req, res) => {
  const body = z.object({
    siteTitleAr: z.string().optional().nullable(),
    siteTitleEn: z.string().optional().nullable(),
    heroTitleAr: z.string().optional().nullable(),
    heroTitleEn: z.string().optional().nullable(),
    whatsapp: z.string().optional().nullable(),
    facebook: z.string().optional().nullable(),
    instagram: z.string().optional().nullable(),
    telegram: z.string().optional().nullable(),
    primaryColor: z.string().optional().nullable(),
    secondaryColor: z.string().optional().nullable(),
  }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ ok: false, message: "Invalid body" });

  const settings = await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", ...body.data },
    update: body.data,
  });
  return res.json({ ok: true, settings });
});

const port = Number(process.env.PORT || 4000);
ensureAdminSeed()
  .then(async () => {
    app.listen(port, () => console.log(`[api] http://localhost:${port}`));
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
