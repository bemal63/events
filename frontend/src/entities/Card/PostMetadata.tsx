import { Post } from "features/post/types";
import { UserAvatar } from "shared/ui/UserAvatar/UserAvatar";
import styles from "./PostMetadata.module.scss";

const publicationDate = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium" });
const eventDate = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "medium",
  timeStyle: "short",
});

export const PostMetadata = ({ post }: { post: Post }) => (
  <div className={styles.metadata}>
    {post.eventStartsAt && (
      <div className={styles.event}>
        <time dateTime={post.eventStartsAt}>
          {eventDate.format(new Date(post.eventStartsAt))}
        </time>
        {post.eventLocation && <span>{post.eventLocation}</span>}
      </div>
    )}
    <div className={styles.byline}>
      {post.user && (
        <span aria-hidden="true">
          <UserAvatar name={post.user.username} url={post.user.avatarUrl} />
        </span>
      )}
      <div className={styles.publication}>
        {post.user && <strong>{post.user.username}</strong>}
        <time dateTime={post.createdAt}>
          Опубликовано {publicationDate.format(new Date(post.createdAt))}
        </time>
      </div>
    </div>
  </div>
);
