import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../prisma/client.js";

const jwtSecret = process.env.JWT_SECRET || "secret";
const toPublicUser = ({ passwordHash, tokenVersion, ...user }) => ({ ...user, _id: user.id });
const session = (user) => ({
  ...toPublicUser(user),
  token: jwt.sign({ _id: user.id, version: user.tokenVersion }, jwtSecret, { expiresIn: "30d" }),
});
const handleError = (res, err, message) => {
  if (err.code === "P2002") return res.status(409).json({ message: "Эта почта или логин уже используются." });
  console.error(err);
  return res.status(500).json({ message });
};

export const login = async (req, res) => {
  try {
    const identifier = (req.body.identifier || req.body.email).trim().toLowerCase();
    const user = await prisma.user.findFirst({ where: {
      OR: [{ email: { equals: identifier, mode: "insensitive" } }, { login: identifier }],
    } });
    if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
      return res.status(401).json({ message: "Неверная почта, логин или пароль." });
    }
    res.json(session(user));
  } catch (err) { handleError(res, err, "Не удалось войти."); }
};

export const register = async (req, res) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    if (await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } })) {
      return res.status(409).json({ message: "Эта почта уже используется." });
    }
    const user = await prisma.user.create({ data: {
      email, username: req.body.username.trim(), login: req.body.login?.trim().toLowerCase() || null,
      passwordHash: await bcrypt.hash(req.body.password, 10),
    } });
    res.status(201).json(session(user));
  } catch (err) { handleError(res, err, "Не удалось зарегистрироваться."); }
};

export const getMe = (req, res) => res.json(toPublicUser(req.user));

export const updateMe = async (req, res) => {
  try {
    const { username, login, email, avatarUrl } = req.body;
    const data = {};
    if (username !== undefined) data.username = username.trim();
    if (login !== undefined) data.login = login.trim().toLowerCase();
    if (email !== undefined) {
      data.email = email.trim().toLowerCase();
      const existing = await prisma.user.findFirst({ where: {
        email: { equals: data.email, mode: "insensitive" }, id: { not: req.userId },
      } });
      if (existing) return res.status(409).json({ message: "Эта почта уже используется." });
    }
    if (avatarUrl !== undefined) data.avatarUrl = avatarUrl;
    const user = await prisma.user.update({ where: { id: req.userId }, data });
    res.json(toPublicUser(user));
  } catch (err) { handleError(res, err, "Не удалось сохранить профиль."); }
};

export const changePassword = async (req, res) => {
  try {
    if (!(await bcrypt.compare(req.body.currentPassword, req.user.passwordHash))) {
      return res.status(400).json({ message: "Текущий пароль указан неверно." });
    }
    const user = await prisma.user.update({
      where: { id: req.userId, tokenVersion: req.user.tokenVersion },
      data: { passwordHash: await bcrypt.hash(req.body.newPassword, 10), tokenVersion: { increment: 1 } },
    });
    res.json(session(user));
  } catch (err) { handleError(res, err, "Не удалось изменить пароль. Повторите вход и попробуйте ещё раз."); }
};
