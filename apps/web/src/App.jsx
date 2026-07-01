import { useAuth } from './auth/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';

export default function App() {
  const { isAuthed } = useAuth();
  return isAuthed ? <Dashboard /> : <Login />;
}
