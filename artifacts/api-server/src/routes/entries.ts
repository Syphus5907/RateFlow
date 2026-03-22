import { Router, type IRouter } from "express";
import { db, entriesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/entries", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const { templateId } = req.query as { templateId?: string };
  let query = db.select().from(entriesTable).orderBy(desc(entriesTable.createdAt));
  
  if (req.user.role === "sub") {
    const entries = await db.select().from(entriesTable)
      .where(eq(entriesTable.submittedBy, req.user.id))
      .orderBy(desc(entriesTable.createdAt));
    res.json(templateId ? entries.filter(e => e.templateId === templateId) : entries);
    return;
  }

  const entries = await query;
  res.json(templateId ? entries.filter(e => e.templateId === templateId) : entries);
});

router.post("/entries", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const { templateId, data } = req.body;
  if (!templateId || !data) {
    res.status(400).json({ error: "templateId and data are required" });
    return;
  }
  const [entry] = await db.insert(entriesTable).values({
    templateId,
    data,
    submittedBy: req.user.id,
  }).returning();
  res.status(201).json(entry);
});

router.delete("/entries/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "super") {
    res.status(403).json({ error: "Forbidden: super users only" });
    return;
  }
  await db.delete(entriesTable).where(eq(entriesTable.id, req.params.id));
  res.status(204).send();
});

export default router;
