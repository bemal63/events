import { useEffect, useRef, useState } from "react";
import styles from "./CreatePostPage.module.scss";
import { createPost, uploadImage } from "api/postService";
import { useNavigate } from "react-router-dom";

export const CreatePostPage = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState<string>("");
  const [text, setText] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!imageFile) {
      setImage(null);
      return;
    }
    const preview = URL.createObjectURL(imageFile);
    setImage(preview);
    return () => URL.revokeObjectURL(preview);
  }, [imageFile]);
  const [error, setError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setError("Выберите изображение JPEG, PNG, WebP или GIF.");
      e.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Размер изображения не должен превышать 10 МБ.");
      e.target.value = "";
      return;
    }
    setError("");
    setImageFile(file);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  const handleSubmit = async () => {
    setError("");

    if (!localStorage.getItem("token")) {
      setError("Сначала войдите или зарегистрируйтесь.");
      navigate("/login");
      return;
    }

    if (title.trim().length < 3 || text.trim().length < 10) {
      setError("Заголовок должен содержать минимум 3 символа, текст — минимум 10.");
      return;
    }

    try {
      setIsSubmitting(true);
      const imageUrl = imageFile ? await uploadImage(imageFile) : null;
      const post = await createPost({
        title,
        text,
        imageUrl,
        tags: [],
      });

      navigate(`/posts/${post.id}`);
    } catch (err) {
      const message = (err as { response?: { data?: { message?: unknown } } } | null)?.response?.data?.message;
      setError(typeof message === "string"
        ? message
        : "Не удалось опубликовать пост. Попробуйте ещё раз.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <input
        className={styles.titleInput}
        type="text"
        placeholder="Заголовок поста..."
        disabled={isSubmitting}
        value={title}
        onChange={handleTitleChange}
      />
      <textarea
        className={styles.textArea}
        placeholder="Введите текст поста..."
        disabled={isSubmitting}
        value={text}
        onChange={handleTextChange}
      />
      <label className={styles.fileLabel}>
        Выбрать файл
        <input
          className={styles.fileInput}
          type="file"
          ref={fileInput}
          disabled={isSubmitting}
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleImageChange}
        />
      </label>
      <small>JPEG, PNG, WebP или GIF, до 10 МБ</small>
      {image && (
        <div className={styles.previewWrapper}>
          <img className={styles.preview} src={image} alt="Предпросмотр выбранного изображения" />
          <button type="button" aria-label="Удалить изображение" disabled={isSubmitting} className={styles.removeButton} onClick={handleRemoveImage}>
            ✖
          </button>
        </div>
      )}
      <div className={styles.actions}>
        <button className={styles.button} type="button" disabled={isSubmitting} onClick={() => fileInput.current?.click()}>
          Добавить картинку
        </button>
        <button
          className={styles.button}
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Публикуем..." : "Опубликовать"}
        </button>
      </div>
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </div>
  );
};
