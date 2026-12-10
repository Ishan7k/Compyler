import { useEffect, useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import {
  fetchProblems,
  fetchDag,
  fetchSubmissions,
  fetchCurrentUser,
  getAuthToken,
  setAuthToken,
  resetDemoUser,
} from './api/client';
import Navbar from './components/Navbar';
import DagGraphView from './components/DagGraphView';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import WelcomePage from './pages/WelcomePage';
import ProblemsPage from './pages/ProblemsPage';
import SolvePage from './pages/SolvePage';
import ProfilePage from './pages/ProfilePage';
import QuizPage from './pages/QuizPage';

function AppShell() {
  const navigate = useNavigate();
  const [authChecked, setAuthChecked] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [problems, setProblems] = useState([]);
  const [dagStatus, setDagStatus] = useState([]);
  const [recommendation, setRecommendation] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [isResetting, setIsResetting] = useState(false);

  const loadWorkspaceData = useCallback(async (userId) => {
    const [probs, dagData, subs] = await Promise.all([
      fetchProblems(),
      fetchDag(userId),
      fetchSubmissions(userId),
    ]);
    setProblems(probs);
    setDagStatus(dagData.dagStatus || []);
    setRecommendation(dagData.recommendation || null);
    setSubmissions(subs);
  }, []);

  useEffect(() => {
    const init = async () => {
      const token = getAuthToken();
      if (!token) {
        setAuthChecked(true);
        return;
      }
      try {
        const user = await fetchCurrentUser();
        setCurrentUser(user);
        await loadWorkspaceData(user.userId);
      } catch {
        setAuthToken(null);
      } finally {
        setAuthChecked(true);
      }
    };
    init();
  }, [loadWorkspaceData]);

  const handleAuthSuccess = async (user) => {
    setCurrentUser(user);
    await loadWorkspaceData(user.userId);
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setDagStatus([]);
    setSubmissions([]);
    setRecommendation(null);
  };

  const handleResetProgress = async () => {
    if (!currentUser) return;
    setIsResetting(true);
    try {
      const res = await resetDemoUser(currentUser.userId);
      setCurrentUser((prev) => ({
        ...prev,
        quizCompleted: false,
        skillLevel: 'Unassessed',
        quizScore: null,
        quizTotal: null,
      }));
      setDagStatus(res.dagStatus || []);
      setRecommendation(res.recommendation || null);
      setSubmissions([]);
    } finally {
      setIsResetting(false);
    }
  };

  const handleQuizCompleted = (quizData) => {
    if (quizData?.user) {
      setCurrentUser((prev) => ({ ...prev, ...quizData.user }));
    }
  };

  const handleSelectDagNode = (dagNodeId) => {
    const match = problems.find((p) => p.dagNodeId === dagNodeId);
    if (match) {
      navigate(`/solve/${match.problemId}`);
    } else {
      navigate('/problems');
    }
  };

  if (!authChecked) {
    return (
      <div className="h-screen bg-slate-950 flex items-center justify-center text-xs text-slate-400">
        Loading Compyler...
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      <Navbar currentUser={currentUser} />

      <Routes>
        <Route
          path="/"
          element={
            <LandingPage
              currentUser={currentUser}
              onAuthSuccess={handleAuthSuccess}
            />
          }
        />

        <Route
          path="/login"
          element={
            currentUser ? (
              <Navigate to="/welcome" replace />
            ) : (
              <LoginPage onAuthSuccess={handleAuthSuccess} />
            )
          }
        />

        <Route
          path="/welcome"
          element={
            currentUser ? (
              <WelcomePage currentUser={currentUser} dagStatus={dagStatus} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/problems"
          element={
            currentUser ? (
              <ProblemsPage
                problems={problems}
                dagStatus={dagStatus}
                submissions={submissions}
                recommendation={recommendation}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/solve/:problemId"
          element={
            currentUser ? (
              <SolvePage
                problems={problems}
                currentUser={currentUser}
                dagStatus={dagStatus}
                submissions={submissions}
                setSubmissions={setSubmissions}
                setDagStatus={setDagStatus}
                setRecommendation={setRecommendation}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/dag"
          element={
            currentUser ? (
              <DagGraphView
                dagStatus={dagStatus}
                recommendation={recommendation}
                onSelectNode={handleSelectDagNode}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/profile"
          element={
            currentUser ? (
              <ProfilePage
                currentUser={currentUser}
                dagStatus={dagStatus}
                submissions={submissions}
                onResetProgress={handleResetProgress}
                isResetting={isResetting}
                onSignOut={handleSignOut}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/quiz"
          element={
            currentUser ? (
              <QuizPage
                currentUser={currentUser}
                problems={problems}
                onQuizCompleted={handleQuizCompleted}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
