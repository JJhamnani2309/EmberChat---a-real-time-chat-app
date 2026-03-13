import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Chat from './pages/Chat';
import LandingPage from './pages/LandingPage';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  return !user ? children : <Navigate to="/" />;
};

function App() {
  const { loading, user } = useAuth();

  if (loading) {
    return <div className="loading-screen text-stone-900 dark:text-slate-100 bg-[#FFF7ED] h-screen flex items-center justify-center font-bold">
      <div className="flex flex-col items-center gap-4">
        <div className="size-16 bg-[#F97316] border-4 border-black animate-stoke shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
          <span className="material-symbols-outlined text-white text-4xl">local_fire_department</span>
        </div>
        <span className="serif-header text-2xl text-black">Stoking the fire...</span>
      </div>
    </div>;
  }

  return (
    <Router>
      <div className="app-container bg-[#FFF7ED] dark:bg-[#1c1917] min-h-screen">
        <Routes>
          <Route path="/login" element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } />
          <Route path="/signup" element={
            <PublicRoute>
              <Signup />
            </PublicRoute>
          } />
          <Route path="/" element={
            user ? <Chat /> : <LandingPage />
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
