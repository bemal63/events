import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiError } from "api/authService";
import { deletePost, fetchPost, resolveImageUrl } from "api/postService";
import { PostMetadata } from "entities/Card/PostMetadata";
import { useAuth } from "features/auth/AuthContext";
import { Post } from "features/post/types";
import { Title } from "shared/ui/Title";
import styles from "./PostPage.module.scss";

type PostState =
  | { status: "loading" | "notFound" | "error" }
  | { status: "loaded"; post: Post };

export function PostPage() {
  const { id } = useParams();

  return id ? <PostDetail key={id} id={id} /> : <PostNotFound />;
}

function PostNotFound() {
  return (
    <main className={styles.status}>
      <Title tag="h2">Публикация не найдена</Title>
      <Link to="/">Вернуться к ленте</Link>
    </main>
  );
}

function PostDetail({ id }: { id: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState<PostState>({ status: "loading" });
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [confirmingDeletion, setConfirmingDeletion] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletionError, setDeletionError] = useState("");
  const deletionRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const request = new AbortController();

    fetchPost(id, request.signal)
      .then((post) => {
        if (!request.signal.aborted) setState({ status: "loaded", post });
      })
      .catch((error: unknown) => {
        if (request.signal.aborted) return;
        const notFound = isAxiosError(error) && error.response?.status === 404;
        setState({ status: notFound ? "notFound" : "error" });
      });

    return () => {
      request.abort();
      deletionRequest.current?.abort();
    };
  }, [id, loadAttempt]);

  async function handleDelete() {
    if (deletionRequest.current) return;

    const request = new AbortController();
    deletionRequest.current = request;
    setIsDeleting(true);
    setDeletionError("");

    try {
      await deletePost(id, request.signal);
      if (!request.signal.aborted) navigate("/", { replace: true });
    } catch (error) {
      if (!request.signal.aborted) {
        setDeletionError(apiError(error, "Не удалось удалить публикацию. Попробуйте ещё раз."));
      }
    } finally {
      deletionRequest.current = null;
      if (!request.signal.aborted) setIsDeleting(false);
    }
  }

  if (state.status === "notFound") return <PostNotFound />;

  if (state.status === "error") {
    return (
      <main className={styles.status}>
        <p role="alert">Не удалось загрузить публикацию.</p>
        <button className={styles.button} type="button" onClick={() => {
          setState({ status: "loading" });
          setLoadAttempt((attempt) => attempt + 1);
        }}>Повторить</button>
      </main>
    );
  }

  if (state.status !== "loaded") {
    return <main className={styles.status}><p role="status">Загрузка…</p></main>;
  }

  const { post } = state;
  const isOwner = Boolean(user && post.user?.id === user.id);

  return (
    <main className={styles.content}>
      <img className={styles.img} src={resolveImageUrl(post.imageUrl)} alt="" />
      <div className={styles.text}>
        <Title center tag="h3">{post.title}</Title>
        <Title className={styles.body} tag="span">{post.text}</Title>
      </div>
      <div className={styles.details}>
        <PostMetadata post={post} />
        {post.eventParticipationUrl && (
          <a className={styles.button} href={post.eventParticipationUrl}>Перейти к участию</a>
        )}
        {isOwner && (
          <div className={styles.management}>
            {confirmingDeletion ? (
              <div className={styles.confirmation} role="group" aria-label="Подтверждение удаления">
                <p>Удалить публикацию?</p>
                <div className={styles.actions}>
                  <button className={styles.secondaryButton} type="button" disabled={isDeleting} onClick={() => {
                    setDeletionError("");
                    setConfirmingDeletion(false);
                  }}>Отмена</button>
                  <button className={styles.dangerButton} type="button" disabled={isDeleting} onClick={handleDelete}>
                    {isDeleting ? "Удаляем…" : "Подтвердить удаление"}
                  </button>
                </div>
                {deletionError && <p className={styles.error} role="alert">{deletionError}</p>}
              </div>
            ) : (
              <div className={styles.actions}>
                <Link className={styles.secondaryButton} to={`/posts/${id}/edit`}>Редактировать</Link>
                <button className={styles.dangerButton} type="button" onClick={() => setConfirmingDeletion(true)}>
                  Удалить
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
