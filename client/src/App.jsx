import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import InterestsPage from "./pages/InterestsPage";
import BadgePage from "./pages/BadgePage";
import ChatPage from "./pages/ChatPage";

const Protected = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<Protected><DashboardPage /></Protected>} />
      <Route path="/profile/:id" element={<Protected><ProfilePage /></Protected>} />
      <Route path="/interests" element={<Protected><InterestsPage /></Protected>} />
      <Route path="/badge" element={<Protected><BadgePage /></Protected>} />
      <Route path="/chat" element={<Protected><ChatPage /></Protected>} />
      <Route path="/chat/:otherUserId" element={<Protected><ChatPage /></Protected>} />
    </Routes>
  );
}
