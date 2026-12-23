
import { Routes, Route, useLocation } from "react-router-dom";

import Sidebar, { MobileBars } from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RiskCheck from "./pages/RiskCheck";
import History from "./pages/History";
import Learn from "./pages/Learn";
import ArticleDetail from "./pages/ArticleDetail";
import Quiz from "./pages/Quiz";
import Game from "./pages/Game";
import Progress from "./pages/Progress";
import NotFound from "./pages/NotFound";
import ReportScam from "./pages/ReportScam";
import AdminDashboard from "./pages/AdminDashboard";
import CheckMessage from "./pages/CheckMessage";
import HelpAfterScam from "./pages/HelpAfterScam";
import MlDemo from "./pages/MlDemo";

export default function App() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen">

      {/* Sidebar Navigation */}
      <Sidebar />
      <MobileBars />

      {/* Main Content */}
      <main className="px-4 pb-32 pt-6 sm:px-8 lg:ml-64 lg:pb-16 lg:pt-10">

        <div key={pathname} className="rise mx-auto max-w-4xl">

          <Routes>

            {/* PUBLIC ROUTES */}

            <Route path="/" element={<Home />} />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />

            <Route path="/check" element={<RiskCheck />} />
            <Route path="/ml-demo" element={<MlDemo />} />

            <Route path="/message" element={<CheckMessage />} />

            <Route path="/help" element={<HelpAfterScam />} />

            <Route path="/report" element={<ReportScam />} />

            <Route path="/learn" element={<Learn />} />

            <Route path="/learn/:id" element={<ArticleDetail />} />

            <Route path="/quiz" element={<Quiz />} />

            <Route path="/game" element={<Game />} />


            {/* ADMIN ONLY ROUTE */}

            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />


            {/* AUTHENTICATED USER ROUTES */}

            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <History />
                </ProtectedRoute>
              }
            />

            <Route
              path="/progress"
              element={
                <ProtectedRoute>
                  <Progress />
                </ProtectedRoute>
              }
            />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Progress />
                </ProtectedRoute>
              }
            />


            {/* 404 PAGE */}

            <Route path="*" element={<NotFound />} />

          </Routes>

        </div>
      </main>
    </div>
  );
}
