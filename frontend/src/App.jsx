import { useCallback, useEffect, useState } from 'react';
import Layout from './components/Layout.jsx';
import { api } from './api/client.js';
import HomePage from './pages/HomePage.jsx';
import MountainsPage from './pages/MountainsPage.jsx';
import GroupsPage from './pages/GroupsPage.jsx';
import ClimbersPage from './pages/ClimbersPage.jsx';
import StatisticsPage from './pages/StatisticsPage.jsx';

export default function App() {
  const [page, setPage] = useState('home');
  const [groupStatusFilter, setGroupStatusFilter] = useState('all');
  const [scrollToClimberForm, setScrollToClimberForm] = useState(false);
  const [data, setData] = useState({ mountains: [], groups: [], climbers: [], activity: [] });
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((items) => items.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback((text, type = 'info') => {
    if (!text) return;
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((items) => [...items, { id, text, type }]);
    window.setTimeout(() => dismissToast(id), 10000);
  }, [dismissToast]);

  const refresh = async () => {
    try {
      const [mountains, groups, climbers, activity] = await Promise.all([
        api.getMountains(),
        api.getGroups(),
        api.getClimbers(),
        api.getActivity(),
      ]);
      setData({ mountains, groups, climbers, activity });
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const commonProps = { ...data, refresh, notify };
  const pages = {
    home: <HomePage {...commonProps} setPage={setPage} setGroupStatusFilter={setGroupStatusFilter} setScrollToClimberForm={setScrollToClimberForm} />,
    mountains: <MountainsPage {...commonProps} />,
    groups: <GroupsPage {...commonProps} statusFilter={groupStatusFilter} setStatusFilter={setGroupStatusFilter} />,
    climbers: <ClimbersPage {...commonProps} scrollToForm={scrollToClimberForm} onScrolledToForm={() => setScrollToClimberForm(false)} />,
    statistics: <StatisticsPage {...commonProps} />,
  };

  return (
    <Layout page={page} setPage={setPage}>
      <div className="toast-stack">
        {toasts.map((toast) => (
          <div className={`toast ${toast.type}`} key={toast.id}>
            <span>{toast.text}</span>
            <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Закрыть уведомление">×</button>
          </div>
        ))}
      </div>
      {pages[page]}
    </Layout>
  );
}
