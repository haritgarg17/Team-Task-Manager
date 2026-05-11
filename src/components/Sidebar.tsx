"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">TaskFlow Pro</div>
      
      <nav className="sidebar-nav">
        <Link href="/dashboard" className={`nav-item ${pathname === '/dashboard' ? 'active' : ''}`}>
          Dashboard
        </Link>
        <Link href="/projects" className={`nav-item ${pathname.startsWith('/projects') ? 'active' : ''}`}>
          Projects
        </Link>
      </nav>

      <div style={{ padding: '0 16px', marginTop: 'auto' }}>
        <div style={{ marginBottom: '16px', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
          <div style={{ fontSize: '14px', fontWeight: '600' }}>{user?.name}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{user?.role}</div>
        </div>
        <button className="btn btn-secondary" style={{ width: '100%' }} onClick={logout}>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
