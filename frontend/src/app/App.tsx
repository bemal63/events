import { ProfilePage } from "pages/ProfilePage/ProfilePage";
import { RequireAuth } from "features/auth/AuthContext";
import {Navbar} from "widgets/Navbar/ui/Navbar/Navbar";
import {MainPage} from "pages/MainPage/MainPage";
import {Route, Routes} from "react-router-dom";
import {PostPage} from "pages/PostPage/PostPage";
import { CreatePostPage, EditPostPage } from "pages/CreatePostPage/CreatePostPage";
import { LoginPage } from "pages/LoginPage/LoginPage";
import { RegisterPage } from "pages/RegisterPage/RegisterPage";
import { NotFound } from "pages/NotFound/NotFound";

export const App = () => {
  return (
    <>
      <Navbar />
      <Routes>
        <Route>
          <Route path="/" element={<MainPage />} />
          <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/posts/:id" element={<PostPage />} />
          <Route path="/posts/:id/edit" element={<RequireAuth><EditPostPage /></RequireAuth>} />
          <Route path="/create" element={<RequireAuth><CreatePostPage /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
};
