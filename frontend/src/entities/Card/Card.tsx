import { resolveImageUrl } from "api/postService";
import { Panel } from "shared/ui/Panel/Panel";
import { Title } from "shared/ui/Title";
import styles from "./Card.module.scss";
import { Link } from "react-router-dom";
import { Post } from "features/post/types";

interface CardProps {
  post: Post;
}

export const Card: React.FC<CardProps> = ({ post }) => {
  const image = resolveImageUrl(post.imageUrl);

  return (
    <Link to={`/posts/${post.id}`}>
      <Panel className={styles.card}>
        <div className={styles.textContent}>
          <Title tag="h3">{post.title}</Title>
          <Title tag="span">{post.text}</Title>
        </div>
        <img className={styles.img} src={image} alt="" />
      </Panel>
    </Link>
  );
};
