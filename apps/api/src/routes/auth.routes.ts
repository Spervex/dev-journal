import { Router } from "express";
import { passport } from "../lib/passport";

export const authRouter = Router();

authRouter.get("/me", (req, res) => {
  if (!req.isAuthenticated?.()) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  const user = req.user as any;
  res.json({ id: user.id, username: user.username, avatarUrl: user.avatarUrl });
});

authRouter.get("/github", passport.authenticate("github"));

authRouter.get(
  "/github/callback",
  passport.authenticate("github", { failureRedirect: "/login" }),
  (req, res) => {
    res.redirect(`${process.env.WEB_APP_URL ?? "http://localhost:5173"}/dashboard`);
  },
);

authRouter.post("/logout", (req, res) => {
  req.logout(() => res.status(204).end());
});
