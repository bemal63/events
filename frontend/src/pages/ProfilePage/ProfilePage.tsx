import { FormEvent, useEffect, useRef, useState } from "react";
import { apiError, changePassword, updateProfile } from "api/authService";
import { uploadImage } from "api/postService";
import { useAuth } from "features/auth/AuthContext";
import { UserAvatar } from "shared/ui/UserAvatar/UserAvatar";
import styles from "./ProfilePage.module.scss";

export function ProfilePage() {
  const { user, setUser, acceptSession } = useAuth();
  const [name, setName] = useState(user?.username || "");
  const [login, setLogin] = useState(user?.login || "");
  const [email, setEmail] = useState(user?.email || "");
  const [avatar, setAvatar] = useState(user?.avatarUrl || null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const saveProfile = async (event: FormEvent) => {
    event.preventDefault(); setError(""); setSuccess(""); setSaving(true);
    try {
      const avatarUrl = file ? await uploadImage(file) : avatar;
      const profile = await updateProfile({ username: name, email, ...(login.trim() ? { login } : {}), avatarUrl });
      setUser(profile); setName(profile.username); setEmail(profile.email); setLogin(profile.login || "");
      setAvatar(profile.avatarUrl); setFile(null); if (input.current) input.current.value = "";
      setSuccess("Профиль сохранён.");
    } catch (err) { setError(apiError(err, "Не удалось сохранить профиль. Попробуйте ещё раз.")); }
    finally { setSaving(false); }
  };
  const savePassword = async (event: FormEvent) => {
    event.preventDefault(); setPasswordError(""); setPasswordSuccess("");
    if (newPassword !== confirmPassword) { setPasswordError("Новые пароли не совпадают."); return; }
    setPasswordSaving(true);
    try {
      acceptSession(await changePassword({ currentPassword, newPassword }));
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
      setPasswordSuccess("Пароль изменён. Сессии на других устройствах завершены.");
    } catch (err) { setPasswordError(apiError(err, "Не удалось изменить пароль.")); }
    finally { setPasswordSaving(false); }
  };
  return <main className={styles.page}>
    <header className={styles.heading}><h2>Личный кабинет</h2><p>Ваш профиль и настройки аккаунта</p></header>
    <div className={styles.grid}>
      <section className={styles.card} aria-labelledby="profile-title">
        <h3 id="profile-title">Профиль</h3>
        <form onSubmit={saveProfile}>
          <fieldset disabled={saving || passwordSaving}>
            <div className={styles.photo}>
              <UserAvatar large name={name} url={preview || avatar} />
              <div className={styles.photoActions}>
                <button type="button" className={styles.secondary} onClick={() => input.current?.click()}>Загрузить фото</button>
                <input ref={input} type="file" aria-label="Фотография профиля" hidden accept="image/jpeg,image/png,image/webp,image/gif" onChange={event => {
                  const selected = event.target.files?.[0]; if (!selected) return;
                  setSuccess("");
                  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(selected.type) || selected.size > 10 * 1024 * 1024) {
                    setError("Выберите JPEG, PNG, WebP или GIF до 10 МБ."); event.target.value = ""; return;
                  }
                  setError(""); setFile(selected);
                }} />
                {(avatar || file) && <button type="button" className={styles.textButton} onClick={() => { setFile(null); setAvatar(null); setSuccess(""); if (input.current) input.current.value = ""; }}>Удалить фото</button>}
                <small>JPEG, PNG, WebP или GIF · до 10 МБ</small>
              </div>
            </div>
            <label>Имя<input required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></label>
            <label>Логин<input required={Boolean(user?.login)} pattern="[A-Za-z0-9_]{3,30}" autoComplete="username" value={login} onChange={e => setLogin(e.target.value)} placeholder="Например, alex_ivanov" /><small>3–30 латинских букв, цифр или символов _</small></label>
            <label>Почта<input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
            <button className={styles.primary} type="submit">{saving ? "Сохраняем…" : "Сохранить изменения"}</button>
          </fieldset>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {success && <p className={styles.success} role="status">{success}</p>}
        </form>
      </section>
      <section className={styles.card} aria-labelledby="password-title">
        <h3 id="password-title">Изменить пароль</h3><p className={styles.description}>Для смены пароля подтвердите текущий.</p>
        <form onSubmit={savePassword}>
          <fieldset disabled={saving || passwordSaving}>
            <label>Текущий пароль<input required type="password" autoComplete="current-password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} /></label>
            <label>Новый пароль<input required minLength={8} type="password" autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} /><small>Минимум 8 символов</small></label>
            <label>Повторите новый пароль<input required minLength={8} type="password" autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /></label>
            <button className={styles.primary} type="submit">{passwordSaving ? "Сохраняем…" : "Изменить пароль"}</button>
          </fieldset>
          {passwordError && <p className={styles.error} role="alert">{passwordError}</p>}
          {passwordSuccess && <p className={styles.success} role="status">{passwordSuccess}</p>}
        </form>
      </section>
    </div>
  </main>;
}
