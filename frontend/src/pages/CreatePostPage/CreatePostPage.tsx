import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { isAxiosError } from "axios";
import { fetchPost } from "api/postService";
import { useAuth } from "features/auth/AuthContext";
import type { Post } from "features/post/types";
import { PostEditor } from "./PostEditor";
import styles from "./CreatePostPage.module.scss";

type EditPostState =
  | { status: "loading" | "missing" | "error" }
  | { status: "ready"; post: Post };

export function CreatePostPage() {
  return <PostEditor />;
}

export function EditPostPage() {
  const { id } = useParams();
  return id ? <EditPostLoader key={id} postId={id} /> : <p role="alert">Публикация не найдена.</p>;
}

function EditPostLoader({ postId }: { postId: string }) {
  const { user } = useAuth();
  const [state, setState] = useState<EditPostState>({ status: "loading" });
  const [requestVersion, setRequestVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchPost(postId, controller.signal)
      .then((post) => {
        if (!controller.signal.aborted) setState({ status: "ready", post });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const missing = isAxiosError(error) && error.response?.status === 404;
        setState({ status: missing ? "missing" : "error" });
      });

    return () => controller.abort();
  }, [postId, requestVersion]);

  if (state.status === "ready" && state.post.user?.id === user?.id && user) {
    return <PostEditor post={state.post} />;
  }

  return (
    <main className={styles.container}>
      {state.status === "loading" && <p role="status">Загружаем публикацию…</p>}
      {state.status === "missing" && <p role="alert">Публикация не найдена.</p>}
      {state.status === "ready" && <p role="alert">Редактировать публикацию может только автор.</p>}
      {state.status === "error" && (
        <>
          <p role="alert">Не удалось загрузить публикацию.</p>
          <button
            className={styles.button}
            type="button"
            onClick={() => {
              setState({ status: "loading" });
              setRequestVersion((version) => version + 1);
            }}
          >
            Повторить
          </button>
        </>
      )}
      {state.status !== "loading" && <Link to="/">Вернуться в ленту</Link>}
    </main>
  );
}
