import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';
import { api } from '../api/endpoints.js';
import { initDashboard } from '../dashboard/script.js';
// `?raw` (Vite) imports the markup as a string so it renders byte-for-byte identical to the original.
import dashboardMarkup from '../dashboard/markup.html?raw';
import '../dashboard/dashboard.css';

export default function Dashboard() {
  const { logout } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    // Wire the sidebar "Sign out" button (part of the original markup) to React's logout.
    const signOutBtn = document.querySelector('.sb-foot .icon-btn[title="Sign out"]');
    const onSignOut = (e) => {
      e.preventDefault();
      logout();
    };
    if (signOutBtn) signOutBtn.addEventListener('click', onSignOut);

    // Fetch the live tenant data, then initialize the dashboard once with it. If the fetch fails
    // (e.g. DB down), initialize with no data so the UI still renders using its built-in defaults.
    (async () => {
      let data;
      try {
       const [
    overview,
    trend,
    funnel,
    searches,
    products,
    revenue
] = await Promise.all([
    api.analyticsOverview(),
    api.analyticsTrend(),
    api.analyticsFunnel(),
    api.analyticsTopSearches(),
    api.analyticsTopProducts(),
    api.analyticsRevenue()
]);

data = {
    overview,
    trend,
    funnel,
    topSearches: searches,
    topProducts: products,
    revenue
};

initDashboard(data);
      } catch (err) {
        console.warn('[dashboard] live data unavailable, using defaults:', err.message);
      }
      if (cancelled) return;
      initDashboard(data); // markup is already in the DOM at this point
      setLoading(false);
    })();

    return () => {
      cancelled = true;
      if (signOutBtn) signOutBtn.removeEventListener('click', onSignOut);
    };
  }, [logout]);

  return (
    <>
      {loading && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            background: '#F6F6F3',
            zIndex: 200,
            font: '600 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
            color: '#5C5C66',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 18,
                height: 18,
                border: '2px solid #E9E9E4',
                borderTopColor: '#A855F7',
                borderRadius: '50%',
                display: 'inline-block',
                animation: 'sl-spin 0.7s linear infinite',
              }}
            />
            Loading your dashboard…
          </div>
          <style>{'@keyframes sl-spin{to{transform:rotate(360deg)}}'}</style>
        </div>
      )}
      {/* The dashboard owns its full layout; render it raw and let the script populate it. */}
      <div dangerouslySetInnerHTML={{ __html: dashboardMarkup }} />
    </>
  );
}
