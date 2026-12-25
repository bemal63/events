import { useEffect, useState } from "react";
import { fetchPosts } from "api/postService";
import { Card } from "entities/Card/Card";
import { Post } from "features/post/types";
import { Content } from "widgets/Content/ui/Content";
import styles from "./MainPage.module.scss";

type FeedState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "loaded"; posts: Post[] };

const isOnDate = (startsAt: string | null | undefined, selectedDate: string) => {
  if (!startsAt) return false;

  const eventDate = new Date(startsAt);
  const [year, month, day] = selectedDate.split("-").map(Number);
  return eventDate.getFullYear() === year &&
    eventDate.getMonth() + 1 === month &&
    eventDate.getDate() === day;
};

const FeedList = ({ upcoming, selectedDate }: { upcoming: boolean; selectedDate: string }) => {
  const [feed, setFeed] = useState<FeedState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchPosts({ upcoming, signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setFeed({ status: "loaded", posts: data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setFeed({ status: "error" });
      });

    return () => controller.abort();
  }, [upcoming, attempt]);

  if (feed.status === "loading") return <p role="status">Загрузка…</p>;

  if (feed.status === "error") {
    return (
      <div className={styles.toolbar}>
        <p role="alert">{upcoming ? "Не удалось загрузить события." : "Не удалось загрузить публикации."}</p>
        <button
          className={styles.button}
          type="button"
          onClick={() => {
            setFeed({ status: "loading" });
            setAttempt((current) => current + 1);
          }}
        >
          Повторить
        </button>
      </div>
    );
  }

  const posts = upcoming && selectedDate
    ? feed.posts.filter((post) => isOnDate(post.eventStartsAt, selectedDate))
    : feed.posts;

  if (posts.length === 0) {
    const emptyMessage = selectedDate
      ? "На эту дату предстоящих событий нет."
      : "Предстоящих событий пока нет.";

    return <p role="status">{upcoming ? emptyMessage : "Публикаций пока нет."}</p>;
  }

  return (
    <Content>
      {posts.map((post) => <Card key={post.id} post={post} />)}
    </Content>
  );
};

export const MainPage = () => {
  const [upcoming, setUpcoming] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");

  return (
    <main className={styles.feed}>
      <div className={styles.toolbar} role="group" aria-label="Лента">
        <button className={styles.button} type="button" aria-pressed={!upcoming} onClick={() => setUpcoming(false)}>
          Все публикации
        </button>
        <button className={styles.button} type="button" aria-pressed={upcoming} onClick={() => setUpcoming(true)}>
          Ближайшие события
        </button>
      </div>
      {upcoming && (
        <div className={styles.toolbar}>
          <label className={styles.dateFilter}>
            Дата мероприятия
            <input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} />
          </label>
          {selectedDate && (
            <button className={styles.button} type="button" onClick={() => setSelectedDate("")}>
              Сбросить дату
            </button>
          )}
        </div>
      )}
      <FeedList key={upcoming ? "upcoming" : "all"} upcoming={upcoming} selectedDate={selectedDate} />
    </main>
  );
};
