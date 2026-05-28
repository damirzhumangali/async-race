import { useLocation, useNavigate } from 'react-router-dom';

interface HeaderProps {
  locked: boolean;
}

const views = [
  { label: 'Garage', path: '/garage' },
  { label: 'Winners', path: '/winners' },
];

export const Header = ({ locked }: HeaderProps) => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <header className="app-header">
      <div>
        <p className="app-header__eyebrow">Async Race</p>
        <h1>Remote garage control for a very fast grid.</h1>
      </div>
      <div className="view-switcher" role="tablist" aria-label="Views">
        {views.map((view) => (
          <button
            key={view.path}
            type="button"
            role="tab"
            aria-selected={location.pathname === view.path}
            className={location.pathname === view.path ? 'is-active' : ''}
            disabled={locked}
            onClick={() => navigate(view.path)}
          >
            {view.label}
          </button>
        ))}
      </div>
    </header>
  );
};
