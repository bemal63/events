import { resolveImageUrl } from "api/postService";
import React, { useEffect, useState } from "react";
import { Title } from "shared/ui/Title";
import styles from "./PostPage.module.scss";
import { useParams } from "react-router-dom";
import { fetchPost } from "api/postService";
import { Post } from "features/post/types";

export const PostPage: React.FC = () => {
  const postId = useParams().id;
  const [post, setPost] = useState<Post | null>(null);
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  useEffect(() => {
    if (!postId) {
      setStatus("error");
      return;
    }

    fetchPost(postId)
      .then((data) => {
        setPost(data);
        setStatus("loaded");
      })
      .catch(() => {
        setStatus("error");
      });
  }, [postId]);

  if (status === "loading") {
    return <>Загрузка...</>;
  }

  if (status === "error" || !post) {
    return <>404</>;
  }

  const image = resolveImageUrl(post.imageUrl);

  return (
    <div className={styles.content}>
      <img className={styles.img} src={image} alt="" />
      <div className={styles.text}>
        <Title center tag="h3">
          {post.title}
        </Title>
        <Title tag="span">{post.text}</Title>
      </div>
    </div>
  );
};
