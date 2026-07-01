import { createRoot } from 'react-dom/client';
import { AuthProvider } from './auth/AuthContext.jsx';
import App from './App.jsx';

// NOTE: React.StrictMode is intentionally omitted.
// The dashboard view injects the original markup and runs an imperative script that binds DOM
// listeners and starts timers/animations. StrictMode double-invokes effects in development, which
// would run that init twice and duplicate listeners. (The script also has its own guard as a
// second line of defense.) Omitting StrictMode keeps the ported behavior identical to the original.
createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
