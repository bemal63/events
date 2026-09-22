import { useAuth } from "features/auth/AuthContext";
import { apiError } from "api/authService";
import { FormEvent, useState } from "react";
import { Avatar, Paper, TextField } from "@mui/material";
import style from "./RegisterPage.module.scss";
import { Title } from "shared/ui/Title";
import { Button } from "@mui/joy";
import { register } from "api/authService";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

export const RegisterPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, acceptSession } = useAuth();
  const [busy, setBusy] = useState(false);
  const [username, setUsername] = useState("");
  const [login, setLogin] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const data = await register({ username, login, email, password });
      acceptSession(data);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(apiError(err, "Не удалось зарегистрироваться. Попробуйте ещё раз."));
    } finally { setBusy(false); }
  };

  if (loading) return <p role="status">Загрузка…</p>;
  if (user) return <Navigate to={location.state?.from || "/"} replace />;

  return (
    <Paper component="form" onSubmit={handleSubmit} className={style.form}>
      <Title className={style.title} center tag="h3">
        Регистрация
      </Title>
      <div className={style.avatar}>
        <Avatar sx={{ width: 100, height: 100 }} />
      </div>
      <TextField required disabled={busy}
        helperText="Имя и Фамилия"
        className={style.field}
        label="Полное имя" autoComplete="name" inputProps={{ minLength: 2, maxLength: 80 }}
        value={username}
        onChange={(event) => setUsername(event.target.value)}
      />
      <TextField required disabled={busy} className={style.field} label="Логин" autoComplete="username"
        helperText="3–30 латинских букв, цифр или символов _" inputProps={{ pattern: "[A-Za-z0-9_]{3,30}" }}
        value={login} onChange={event => setLogin(event.target.value)} />
      <TextField required disabled={busy}
        type="email" autoComplete="email"
        helperText="E-mail"
        className={style.field}
        label="E-Mail"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <TextField required disabled={busy}
        helperText="Пароль"
        className={style.field}
        label="Пароль"
        type="password"
        autoComplete="new-password"
        inputProps={{ minLength: 8 }}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Button variant="soft" color="neutral" size="lg" type="submit" disabled={busy}>
        Регистрация
      </Button>
      {error && <p role="alert" className={style.error}>{error}</p>}
    </Paper>
  );
};
