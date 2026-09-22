import { useAuth } from "features/auth/AuthContext";
import { apiError } from "api/authService";
import { FormEvent, useState } from "react";
import style from "./LoginPage.module.scss";
import { Paper, TextField } from "@mui/material";
import { Title } from "shared/ui/Title";
import { Button } from "@mui/joy";
import { login } from "api/authService";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, acceptSession } = useAuth();
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const data = await login({ identifier: email, password });
      acceptSession(data);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(apiError(err, "Не удалось войти. Попробуйте ещё раз."));
    } finally { setBusy(false); }
  };

  if (loading) return <p role="status">Загрузка…</p>;
  if (user) return <Navigate to={location.state?.from || "/"} replace />;

  return (
    <Paper component="form" onSubmit={handleSubmit} className={style.form}>
      <Title center tag="h3" className={style.title}>
        Войти
      </Title>
      <TextField required disabled={busy}
        className={style.field}
        label="Почта или логин"
        autoComplete="username"
        helperText="Введите почту или логин"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <TextField required disabled={busy}
        className={style.field}
        label="Пароль"
        type="password"
        autoComplete="current-password"
        helperText="Введите пароль"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Button variant="soft" size="lg" color="neutral" type="submit" disabled={busy}>
        Войти
      </Button>
      {error && <p role="alert" className={style.error}>{error}</p>}
    </Paper>
  );
};
