import { useState } from "react";
import { resolveImageUrl } from "api/postService";
import styles from "./UserAvatar.module.scss";
export function UserAvatar({ name, url, large = false }: { name: string; url?: string | null; large?: boolean }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const src = url ? resolveImageUrl(url) : null;
  return <span className={`${styles.avatar} ${large ? styles.large : ""}`}>
    {src && failedUrl !== src ? <img src={src} alt={`Аватар: ${name}`} onError={() => setFailedUrl(src)} />
      : <span aria-label={`Аватар: ${name}`}>{name.trim().slice(0, 1).toUpperCase() || "?"}</span>}
  </span>;
}
