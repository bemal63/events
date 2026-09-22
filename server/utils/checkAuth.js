import jwt from "jsonwebtoken";
import { prisma } from "../prisma/client.js";

export default async (req, res, next) => {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
  } catch {
    return res.status(401).json({ message: "Войдите в аккаунт." });
  }
  try {
    const user = await prisma.user.findUnique({ where: { id: decoded._id } });
    if (!user || user.tokenVersion !== (decoded.version ?? 0)) {
      return res.status(401).json({ message: "Сессия завершена. Войдите снова." });
    }
    req.userId = user.id;
    req.user = user;
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Не удалось проверить сессию." });
  }
};
