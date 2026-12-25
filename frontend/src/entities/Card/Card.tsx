import { resolveImageUrl } from "api/postService";
import { Panel } from "shared/ui/Panel/Panel";
import { Link } from "react-router-dom";
import { Post } from "features/post/types";
import { PostMetadata } from "./PostMetadata";
import styles from "./Card.module.scss";

interface CardProps {
  post: Post;
}

export const Card = ({ post }: CardProps) => {
  const titleId = `post-title-${post.id}`;

  return (
    <Link className={styles.link} to={`/posts/${post.id}`} aria-labelledby={titleId}>
      <Panel className={styles.card} pointer>
        <img className={styles.img} src={resolveImageUrl(post.imageUrl)} alt="" loading="lazy" />
        <div className={styles.content}>
          <h2 className={styles.title} id={titleId}>{post.title}</h2>
          <p className={styles.preview}>{post.text}</p>
          <PostMetadata post={post} />
        </div>
      </Panel>
    </Link>
  );
};
