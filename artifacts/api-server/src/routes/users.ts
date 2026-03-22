import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/users", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "super") {
    res.status(403).json({ error: "Forbidden: super users only" });
    return;
  }
  const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);
  res.json(users);
});

router.patch("/users/:id/role", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "super") {
    res.status(403).json({ error: "Forbidden: super users only" });
    return;
  }
  const { role } = req.body;
  if (!role || !["super", "sub"].includes(role)) {
    res.status(400).json({ error: "role must be super or sub" });
    return;
  }
  const [user] = await db.update(usersTable)
    .set({ role })
    .where(eq(usersTable.id, req.params.id))
    .returning();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

export default router;
