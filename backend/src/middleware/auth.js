import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const [scheme, token, ...extra] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token || extra.length > 0) {
    return res.status(401).json({ error: "Autentificare necesară" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const id = Number(payload.sub);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(401).json({ error: "Token invalid sau expirat" });
    }
    req.user = { id, email: payload.email };
    return next();
  } catch {
    return res.status(401).json({ error: "Token invalid sau expirat" });
  }
}
