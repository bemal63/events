import express from "express";
import multer from "multer";
import fs from "fs";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import cors from "cors";
import "dotenv/config";

import {
  loginValidation,
  profileValidation,
  passwordValidation,
  registerValidation,
} from "./validations/auth.js";
import { postCreateValidation, postUpdateValidation } from "./validations/post.js";

import checkAuth from "./utils/checkAuth.js";
import * as UserController from "./controllers/userController.js";
import * as PostController from "./controllers/postController.js";
import validatorError from "./utils/validatorError.js";

const app = express();
const port = process.env.PORT || 3000;

if (!process.env.DATABASE_URL) {
  console.warn("DATABASE_URL is not set. Prisma requests will fail until it is configured.");
}

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://127.0.0.1:5173",
  })
);
app.use(express.json());

const uploadsDir = fileURLToPath(new URL("./uploads/", import.meta.url));
fs.mkdirSync(uploadsDir, { recursive: true });
const imageExtensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (_, file, cb) => cb(null, `${randomUUID()}${imageExtensions[file.mimetype]}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_, file, cb) => {
    if (!imageExtensions[file.mimetype]) {
      return cb(new Error("Выберите изображение JPEG, PNG, WebP или GIF."));
    }
    cb(null, true);
  },
});
app.use("/uploads", express.static(uploadsDir, {
  setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
}));

app.post("/auth/login", loginValidation, validatorError, UserController.login);
app.post(
  "/auth/register",
  registerValidation,
  validatorError,
  UserController.register
);
app.get("/auth/me", checkAuth, UserController.getMe);
app.patch("/auth/me", checkAuth, profileValidation, validatorError, UserController.updateMe);
app.patch("/auth/password", checkAuth, passwordValidation, validatorError, UserController.changePassword);

app.post("/upload", checkAuth, (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      return res.status(err.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({
        message: err.code === "LIMIT_FILE_SIZE"
          ? "Размер изображения не должен превышать 10 МБ."
          : err instanceof multer.MulterError ? "Не удалось загрузить файл." : err.message,
      });
    }
    if (!req.file) {
      return res.status(400).json({ message: "Выберите изображение." });
    }
    res.status(201).json({ url: `/uploads/${req.file.filename}` });
  });
});

app.get("/posts", PostController.getAll);
app.get("/posts/:id", PostController.getOne);
app.post(
  "/posts",
  checkAuth,
  postCreateValidation,
  validatorError,
  PostController.create
);
app.delete("/posts/:id", checkAuth, PostController.remove);
app.patch("/posts/:id", checkAuth, postUpdateValidation, validatorError, PostController.update);

app.listen(port, (err) => {
  if (err) {
    console.log(err);
  }
  console.log(`Server started on port ${port}`);
});
