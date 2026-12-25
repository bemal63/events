import { body } from "express-validator";

const postValidation = (partial) => [
  body("title", "Заголовок должен содержать минимум 3 символа.")
    .optional(partial).isString().bail().trim().isLength({ min: 3 }),
  body("text", "Текст должен содержать минимум 10 символов.")
    .optional(partial).isString().bail().trim().isLength({ min: 10 }),
  body("tags", "Теги должны быть массивом строк.")
    .optional().isArray().bail().custom(tags => tags.every(tag => typeof tag === "string")),
  body("imageUrl", "Неверная ссылка на изображение.")
    .optional({ values: "null" }).isString().bail()
    .matches(/^\/uploads\/[a-f0-9-]+\.(jpg|png|webp|gif)$/),
  body("eventStartsAt", "Укажите дату, время и часовой пояс мероприятия.")
    .optional({ values: "null" }).isString().bail()
    .matches(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/).bail()
    .isISO8601({ strict: true, strictSeparator: true }).bail().toDate(),
  body("eventLocation", "Укажите место или онлайн-площадку, до 250 символов.")
    .optional({ values: "null" }).isString().bail().trim().isLength({ min: 1, max: 250 }),
  body("eventParticipationUrl", "Укажите ссылку для участия, начинающуюся с http:// или https://.")
    .optional({ values: "null" }).isString().bail().trim().isLength({ max: 2048 }).bail()
    .matches(/^https?:\/\/[^/\\\s]/i).bail()
    .custom(value => {
      const url = new URL(value);
      return !url.username && !url.password;
    }),
];

export const postCreateValidation = postValidation(false);
export const postUpdateValidation = postValidation(true);
