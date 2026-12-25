import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiError } from "api/authService";
import { createPost, resolveImageUrl, updatePost, uploadImage } from "api/postService";
import type { Post } from "features/post/types";
import styles from "./CreatePostPage.module.scss";

const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const imageSizeLimit = 10 * 1024 * 1024;

function toLocalDateTime(timestamp?: string | null): string {
  if (!timestamp) return "";

  const date = new Date(timestamp);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

function isParticipationUrl(value: string): boolean {
  try {
    if (!/^https?:\/\//i.test(value)) return false;
    const url = new URL(value);
    return !url.username && !url.password;
  } catch {
    return false;
  }
}

export function PostEditor({ post }: { post?: Post }) {
  const navigate = useNavigate();
  const initialStartsAt = toLocalDateTime(post?.eventStartsAt);
  const [title, setTitle] = useState(post?.title ?? "");
  const [text, setText] = useState(post?.text ?? "");
  const [isEvent, setIsEvent] = useState(Boolean(post?.eventStartsAt));
  const [startsAt, setStartsAt] = useState(initialStartsAt);
  const [location, setLocation] = useState(post?.eventLocation ?? "");
  const [participationUrl, setParticipationUrl] = useState(post?.eventParticipationUrl ?? "");
  const [imageUrl, setImageUrl] = useState(post?.imageUrl ?? null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const imagePicker = useRef<HTMLButtonElement>(null);
  const activeSubmission = useRef<AbortController | null>(null);

  useEffect(() => () => activeSubmission.current?.abort(), []);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }

    const preview = URL.createObjectURL(imageFile);
    setImagePreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [imageFile]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    const supportedType = imageTypes.includes(file.type);
    if (!supportedType || file.size > imageSizeLimit) {
      setError(
        supportedType
          ? "Размер изображения не должен превышать 10 МБ."
          : "Выберите изображение JPEG, PNG, WebP или GIF."
      );
      event.currentTarget.value = "";
      return;
    }

    setError("");
    setImageFile(file);
  }

  function clearSelectedFile() {
    setImageFile(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeSubmission.current) return;
    setError("");

    const cleanTitle = title.trim();
    const cleanText = text.trim();
    const cleanLocation = location.trim();
    const cleanParticipationUrl = participationUrl.trim();
    const startDate = new Date(startsAt);

    if (cleanTitle.length < 3 || cleanText.length < 10) {
      setError("Заголовок должен содержать минимум 3 символа, текст публикации — минимум 10.");
      return;
    }

    if (isEvent && (!cleanLocation || Number.isNaN(startDate.getTime()))) {
      setError("Укажите дату, время и место мероприятия.");
      return;
    }

    if (isEvent && cleanParticipationUrl && !isParticipationUrl(cleanParticipationUrl)) {
      setError("Введите ссылку, которая начинается с http:// или https:// и не содержит логин или пароль.");
      return;
    }

    let eventStartsAt = null;
    if (isEvent) {
      const savedStartsAt = startsAt === initialStartsAt ? post?.eventStartsAt : null;
      eventStartsAt = savedStartsAt || startDate.toISOString();
    }

    const submission = new AbortController();
    activeSubmission.current = submission;
    setIsSubmitting(true);

    try {
      let savedImageUrl = imageUrl;
      if (imageFile) {
        savedImageUrl = await uploadImage(imageFile);
        if (submission.signal.aborted) return;
        setImageUrl(savedImageUrl);
        clearSelectedFile();
      }

      const payload = {
        title: cleanTitle,
        text: cleanText,
        imageUrl: savedImageUrl,
        eventStartsAt,
        eventLocation: isEvent ? cleanLocation : null,
        eventParticipationUrl: isEvent ? cleanParticipationUrl || null : null,
      };

      const savedPost = post ? await updatePost(post.id, payload) : await createPost(payload);
      if (!submission.signal.aborted) navigate(`/posts/${savedPost.id}`);
    } catch (error) {
      if (!submission.signal.aborted) {
        setError(apiError(error, "Не удалось сохранить публикацию. Попробуйте ещё раз."));
      }
    } finally {
      activeSubmission.current = null;
      if (!submission.signal.aborted) setIsSubmitting(false);
    }
  }

  const preview = imagePreview ?? (imageUrl ? resolveImageUrl(imageUrl) : null);

  return (
    <main className={styles.container} aria-label={post ? "Редактирование публикации" : "Новая публикация"}>
      <form onSubmit={handleSubmit}>
        <fieldset className={styles.formFields} disabled={isSubmitting}>
          <input
            className={styles.titleInput}
            type="text"
            aria-label="Заголовок"
            placeholder="Заголовок поста..."
            required
            minLength={3}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <textarea
            className={styles.textArea}
            aria-label="Текст"
            placeholder="Введите текст поста..."
            required
            minLength={10}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <div className={styles.options}>
            <button className={styles.fileButton} type="button" onClick={() => fileInput.current?.click()}>
              Выбрать файл
            </button>
            <input
              className={styles.fileInput}
              type="file"
              ref={fileInput}
              accept={imageTypes.join(",")}
              onChange={handleImageChange}
            />
            <label className={styles.checkbox}>
              <input
                type="checkbox"
                checked={isEvent}
                onChange={(event) => setIsEvent(event.target.checked)}
              />
              Добавить дату и место мероприятия
            </label>
          </div>
          <small>JPEG, PNG, WebP или GIF, до 10 МБ</small>
          {preview && (
            <div className={styles.previewWrapper}>
              <img className={styles.preview} src={preview} alt="Предпросмотр изображения" />
              <button
                className={styles.removeButton}
                type="button"
                aria-label="Удалить изображение"
                onClick={() => {
                  clearSelectedFile();
                  setImageUrl(null);
                  imagePicker.current?.focus();
                }}
              >
                ×
              </button>
            </div>
          )}
          {isEvent && (
            <fieldset className={styles.eventFields}>
              <legend>Мероприятие</legend>
              <label className={styles.field}>
                Дата и время начала
                <input
                  type="datetime-local"
                  required
                  value={startsAt}
                  onChange={(event) => setStartsAt(event.target.value)}
                />
                <small>Время по часовому поясу устройства</small>
              </label>
              <label className={styles.field}>
                Место проведения
                <input
                  type="text"
                  required
                  maxLength={250}
                  placeholder="Город и адрес или онлайн"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                />
              </label>
              <label className={styles.field}>
                Ссылка для участия (необязательно)
                <input
                  type="url"
                  maxLength={2048}
                  placeholder="https://"
                  value={participationUrl}
                  onChange={(event) => setParticipationUrl(event.target.value)}
                />
              </label>
            </fieldset>
          )}
          <div className={styles.actions}>
            <button
              ref={imagePicker}
              className={styles.button}
              type="button"
              onClick={() => fileInput.current?.click()}
            >
              {preview ? "Заменить картинку" : "Добавить картинку"}
            </button>
            <div className={styles.submitActions}>
              {post && <Link to={`/posts/${post.id}`}>Отмена</Link>}
              <button className={styles.button} type="submit">
                {isSubmitting ? "Сохраняем…" : post ? "Сохранить" : "Опубликовать"}
              </button>
            </div>
          </div>
          {error && <p role="alert" className={styles.error}>{error}</p>}
        </fieldset>
      </form>
    </main>
  );
}
