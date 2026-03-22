import { Router, type IRouter } from "express";
import { db, templatesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/templates", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const templates = await db.select().from(templatesTable).orderBy(templatesTable.createdAt);
  res.json(templates);
});

router.get("/templates/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const [template] = await db.select().from(templatesTable).where(eq(templatesTable.id, req.params.id));
  if (!template) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(template);
});

router.post("/templates", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "super") {
    res.status(403).json({ error: "Forbidden: super users only" });
    return;
  }
  const { name, description, fields } = req.body;
  if (!name || !fields) {
    res.status(400).json({ error: "name and fields are required" });
    return;
  }
  const [template] = await db.insert(templatesTable).values({
    name,
    description: description ?? null,
    fields,
    createdBy: req.user.id,
  }).returning();
  res.status(201).json(template);
});

router.put("/templates/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "super") {
    res.status(403).json({ error: "Forbidden: super users only" });
    return;
  }
  const { name, description, fields } = req.body;
  const [template] = await db.update(templatesTable)
    .set({ name, description: description ?? null, fields })
    .where(eq(templatesTable.id, req.params.id))
    .returning();
  if (!template) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(template);
});

router.delete("/templates/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "super") {
    res.status(403).json({ error: "Forbidden: super users only" });
    return;
  }
  await db.delete(templatesTable).where(eq(templatesTable.id, req.params.id));
  res.status(204).send();
});

export default router;
