import { Routes, Route } from "react-router-dom";
import RootLayout from "../layouts/RootLayout";
import HomePage from "../pages/HomePage";
import SignupPage from "../pages/SignupPage";
import LoginPage from "../pages/LoginPage";
import BoardWritePage from "../pages/BoardWritePage";
import BoardListPage from "../pages/BoardListPage";
import BoardDetailPage from "../pages/BoardDetailPage";
import BoardEditPage from "../pages/BoardEditPage";


export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element= {<LoginPage />}/>
        <Route path="/boardWrite" element = {<BoardWritePage />}/>
        <Route path="/boards" element={<BoardListPage />}/>
        <Route path="/board/:boardBno" element={<BoardDetailPage />}/>
        <Route path="/board/:boardBno/edit" element={<BoardEditPage />}/>
      </Route>
    </Routes>
  );
}
