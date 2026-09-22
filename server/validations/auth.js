import { body } from "express-validator";

const loginRule = () => body("login", "Логин: 3–30 латинских букв, цифр или символов _.")
  .isString().bail().trim().matches(/^[a-zA-Z0-9_]{3,30}$/);
const passwordRule = (field) => body(field, "Пароль: от 8 символов, не более 72 байт.")
  .isString().bail().isLength({ min: 8 }).custom(value => Buffer.byteLength(value, "utf8") <= 72);
const nameRule = () => body("username", "Имя должно содержать от 2 до 80 символов.")
  .isString().bail().trim().isLength({ min: 2, max: 80 });

export const loginValidation = [
  body().custom(value => typeof (value.identifier || value.email) === "string" && (value.identifier || value.email).trim().length > 0)
    .withMessage("Введите почту или логин."),
  body("password", "Введите пароль.").isString().bail().notEmpty(),
];
export const registerValidation = [
  body("email", "Неверный формат почты.").isEmail(),
  passwordRule("password"), nameRule(), loginRule().optional(),
];
export const profileValidation = [
  nameRule().optional(), loginRule().optional(),
  body("email", "Неверный формат почты.").optional().isEmail(),
  body("avatarUrl", "Загрузите изображение для аватара.").optional({ nullable: true })
    .isString().bail().matches(/^\/uploads\/[a-f0-9-]+\.(jpg|png|webp|gif)$/),
];
export const passwordValidation = [
  body("currentPassword", "Введите текущий пароль.").isString().bail().notEmpty(),
  passwordRule("newPassword"),
];

export const postCreateValidation = [
  body("title", "Введите заголовок статьи").isLength({ min: 3 }).isString(),
  body("text", "Введите текст статьи")
    .isLength({
      min: 10,
    })
    .isString(),
  body("tags", "Неверный формат тэгов (укажите массив)").optional().isArray(),
  body("imageUrl", "Неверная ссылка на изображение")
    .optional({ nullable: true })
    .matches(/^\/uploads\/[a-f0-9-]+\.(jpg|png|webp|gif)$/),
];
