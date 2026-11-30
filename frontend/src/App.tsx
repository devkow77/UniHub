import { Routes, Route, Navigate } from "react-router";
import LoginPage from "./pages/LoginPage";
import ProtectedRoute from "./layouts/ProtectedRoute";
import ProfilePage from "./pages/ProfilePage";
import PublicProfilePage from "./pages/PublicProfilePage";
import UsersPage from "./pages/UsersPage";
import RegisterPage from "./pages/RegisterPage";
import FriendRequestsPage from "./pages/FriendsRequestsPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/users/:id" element={<PublicProfilePage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/friends/requests" element={<FriendRequestsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
