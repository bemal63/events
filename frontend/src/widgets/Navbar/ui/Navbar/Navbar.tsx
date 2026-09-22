import style from "./Navbar.module.scss";
import { Title } from "shared/ui/Title";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "features/auth/AuthContext";
import { UserAvatar } from "shared/ui/UserAvatar/UserAvatar";

export const Navbar = () => {
  const { user, loading, error, retry, logout } = useAuth();
  const navigate = useNavigate();
  return <nav className={style.navbar} aria-label="Основная навигация">
    <Link to="/" className={style.event}><Title tag="h1">Event</Title></Link>
    <div className={style.actions}>
      {loading ? <span role="status">Загрузка…</span> : error ? <button onClick={retry}>Повторить вход</button> : user ? <>
        <Link to="/profile" className={style.identity}><UserAvatar name={user.username} url={user.avatarUrl} /><span>{user.username}</span></Link>
        <Link to="/create" className={style.create}>Создать</Link>
        <Link to="/profile">Профиль</Link>
        <button onClick={() => { logout(); navigate("/", { replace: true }); }}>Выйти</button>
      </> : <><Link to="/login">Войти</Link><Link to="/register">Регистрация</Link></>}
    </div>
  </nav>;
};
