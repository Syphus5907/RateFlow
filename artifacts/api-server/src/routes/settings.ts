import { Router, type IRouter } from "express";

const router: IRouter = Router();

let appSettings = {
  appName: "Rate Flow",
  allowSubUserDownload: true,
};

router.get("/settings", (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "super") {
    res.status(403).json({ error: "Forbidden: super users only" });
    return;
  }
  res.json(appSettings);
});

router.put("/settings", (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "super") {
    res.status(403).json({ error: "Forbidden: super users only" });
    return;
  }
  const { appName, allowSubUserDownload } = req.body;
  if (typeof appName !== "string" || typeof allowSubUserDownload !== "boolean") {
    res.status(400).json({ error: "Invalid settings" });
    return;
  }
  appSettings = { appName, allowSubUserDownload };
  res.json(appSettings);
});

export default router;
