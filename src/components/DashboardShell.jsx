import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function DashboardShell({
  title,
  roleLabel,
  accentColor = '#ffd700',
  navItems = [],
  activeTab,
  onTabChange,
  children,
}) {
  const navigate = useNavigate();
  const { user, logout, dbReady } = useApp();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="role-dashboard-shell">
      <aside className="role-dashboard-sidebar">
        <div style={{ marginBottom: '12px', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{
            display: 'inline-block',
            fontSize: '10px',
            fontWeight: 900,
            textTransform: 'uppercase',
            letterSpacing: '0.6px',
            color: accentColor,
            background: `${accentColor}1f`,
            border: `1px solid ${accentColor}66`,
            padding: '3px 8px',
            borderRadius: '10px',
            marginBottom: '6px',
          }}>
            {roleLabel}
          </div>
          <div style={{ fontSize: '15px', fontWeight: 900, color: '#fff' }}>{title}</div>
          <div style={{ fontSize: '11px', color: '#8e8e93', marginTop: '2px' }}>{user?.email}</div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'inherit', gap: '4px', flexWrap: 'nowrap' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  width: '100%',
                  padding: '9px 11px',
                  borderRadius: '11px',
                  border: active ? `1px solid ${accentColor}88` : '1px solid transparent',
                  background: active ? `${accentColor}22` : 'transparent',
                  color: active ? accentColor : '#b0b0b8',
                  fontSize: '12.5px',
                  fontWeight: active ? 800 : 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                  flexShrink: 0,
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {Icon && <Icon size={15} />}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span style={{
                    fontSize: '10px',
                    fontWeight: 900,
                    background: accentColor,
                    color: '#000',
                    padding: '1px 6px',
                    borderRadius: '8px',
                  }}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: '100%',
              padding: '9px 11px',
              borderRadius: '11px',
              border: '1px solid rgba(239,68,68,0.3)',
              background: 'rgba(239,68,68,0.08)',
              color: '#ef4444',
              fontSize: '12.5px',
              fontWeight: 800,
              cursor: 'pointer',
              marginTop: '6px',
              flexShrink: 0,
            }}
          >
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </nav>
      </aside>

      <section style={{ minWidth: 0, width: '100%' }}>
        {!dbReady && (
          <div style={{
            background: 'rgba(245, 158, 11, 0.14)',
            border: '1px solid #f59e0b',
            borderRadius: '14px',
            padding: '12px 16px',
            marginBottom: '14px',
            fontSize: '12.5px',
            color: '#fde68a',
          }}>
            <strong>Database setup required:</strong> Run <code>supabase/migrations/001_full_schema.sql</code> in your Supabase SQL Editor to activate all live tables, RLS policies, and Realtime sync.
          </div>
        )}
        {children}
      </section>
    </div>
  );
}
