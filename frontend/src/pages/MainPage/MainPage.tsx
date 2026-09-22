import { Card } from 'entities/Card/Card';
import { Content } from 'widgets/Content/ui/Content';
import { useEffect, useState } from 'react';
import { fetchPosts } from 'api/postService';
import { Post } from 'features/post/types';

export const MainPage = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  useEffect(() => {
    fetchPosts()
      .then(({ data }) => {
        setPosts(data);
        setStatus("loaded");
      })
      .catch(() => {
        setStatus("error");
      });
  }, []);

  return (
    <main>
      <Content>
        {status === "loading" && <span>Загрузка...</span>}
        {status === "error" && <span>Не удалось загрузить посты</span>}
        {status === "loaded" && posts.length === 0 && <span>Постов пока нет</span>}
        {posts.map((post) => (
          <Card key={post.id} post={post} />
        ))}
      </Content>
    </main>
  );
}
