import { BarChart3, Home, Mountain, Users, UserRound } from 'lucide-react';
import alpineEmblem from '../assets/alpine-emblem.svg';

const navItems = [
  { id: 'home', label: 'Главная', icon: Home },
  { id: 'mountains', label: 'Горы', icon: Mountain },
  { id: 'groups', label: 'Группы', icon: Users },
  { id: 'climbers', label: 'Альпинисты', icon: UserRound },
  { id: 'statistics', label: 'Статистика', icon: BarChart3 },
];

export default function Layout({ page, setPage, children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="emblem-button" type="button" onClick={() => setPage('home')} aria-label="На главную">
          <img src={alpineEmblem} alt="" />
        </button>

        <div className="menu-title">Навигация</div>
        <nav className="nav">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} className={page === id ? 'active' : ''} onClick={() => setPage(id)}>
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
