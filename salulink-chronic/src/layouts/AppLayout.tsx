import { Link, Outlet, useLocation } from 'react-router-dom'

export function AppLayout() {
  const loc = useLocation()
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 240, borderRight: '1px solid #eee', padding: 16 }}>
        <h3>SaluLink</h3>
        <nav>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li><Link to="/assessment">Create New Case</Link></li>
            <li><Link to="/cases">View Cases</Link></li>
          </ul>
        </nav>
        <div style={{ marginTop: 16, fontSize: 12, color: '#666' }}>Route: {loc.pathname}</div>
      </aside>
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
    </div>
  )
}


