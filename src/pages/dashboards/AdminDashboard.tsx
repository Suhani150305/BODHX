import { useAuth } from '../../context/AuthContext';
import {
    Activity,
    AlertCircle,
    BarChart2,
    Database,
    LayoutDashboard,
    LogOut,
    Settings,
    Shield,
    Users,
    Server,
    Search
} from 'lucide-react';

export default function AdminDashboard() {
    const { user, logout } = useAuth();

    return (
        <div className="sidebar-layout fade-in">
            {/* Sidebar */}
            <aside className="sidebar">
                <div style={{ marginBottom: '2rem', padding: '0 1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <div style={{
                            padding: '0.5rem',
                            background: 'linear-gradient(135deg, var(--error), var(--secondary))',
                            borderRadius: '0.5rem',
                            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
                        }}>
                            <Shield size={24} color="white" />
                        </div>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0 }}>Bodhx LMS</h2>
                    </div>
                    <p style={{ fontSize: '0.8rem', margin: 0, paddingLeft: '3.5rem', color: 'var(--text-muted)' }}>ADMIN CONSOLE</p>
                </div>

                <nav style={{ flex: 1 }}>
                    <a href="#" className="nav-item active">
                        <LayoutDashboard size={20} />
                        <span>Overview</span>
                    </a>
                    <a href="#" className="nav-item">
                        <Users size={20} />
                        <span>User Management</span>
                    </a>
                    <a href="#" className="nav-item">
                        <Database size={20} />
                        <span>System Data</span>
                    </a>
                    <a href="#" className="nav-item">
                        <Activity size={20} />
                        <span>Activity Logs</span>
                    </a>
                    <div style={{ margin: '1rem 0', borderTop: '1px solid var(--border)' }} />
                    <a href="#" className="nav-item">
                        <Settings size={20} />
                        <span>Settings</span>
                    </a>
                </nav>

                <button
                    onClick={logout}
                    className="nav-item"
                    style={{
                        marginTop: 'auto',
                        border: 'none',
                        background: 'rgba(239, 68, 68, 0.1)',
                        color: 'var(--error)',
                        width: '100%',
                        cursor: 'pointer',
                        justifyContent: 'center',
                        fontWeight: '600'
                    }}
                >
                    <LogOut size={20} />
                    <span>Sign Out</span>
                </button>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                <header style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '2rem'
                }}>
                    <div>
                        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: '700' }}>Welcome, {user?.name || 'Admin'}</h1>
                        <p>System overview and management console.</p>
                    </div>

                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                        <div className="glass-panel" style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '2rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            width: '300px'
                        }}>
                            <Search size={18} color="var(--text-muted)" />
                            <input
                                type="text"
                                placeholder="Search users, logs..."
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--text)',
                                    outline: 'none',
                                    fontSize: '0.9rem',
                                    width: '100%'
                                }}
                            />
                        </div>

                        <div className="glass-panel" style={{ padding: '0.5rem 1rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ width: '8px', height: '8px', background: '#34d399', borderRadius: '50%', boxShadow: '0 0 8px #34d399' }} />
                            <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>System Operational</span>
                        </div>

                        <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, var(--error), var(--secondary))',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: '700'
                        }}>
                            {user?.name?.charAt(0) || 'A'}
                        </div>
                    </div>
                </header>

                {/* Stats Grid */}
                <div className="grid" style={{ marginBottom: '2rem', gridTemplateColumns: 'repeat(4, 1fr)' }}>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                            <Users size={24} />
                        </div>
                        <div className="stat-info">
                            <h3>Total Users</h3>
                            <p>1,248</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.1)', color: 'var(--primary)' }}>
                            <Server size={24} />
                        </div>
                        <div className="stat-info">
                            <h3>Server Load</h3>
                            <p>24%</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(236, 72, 153, 0.1)', color: 'var(--secondary)' }}>
                            <BarChart2 size={24} />
                        </div>
                        <div className="stat-info">
                            <h3>Active Sessions</h3>
                            <p>86</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(251, 191, 36, 0.1)', color: '#fbbf24' }}>
                            <AlertCircle size={24} />
                        </div>
                        <div className="stat-info">
                            <h3>System Alerts</h3>
                            <p>0</p>
                        </div>
                    </div>
                </div>

                {/* Content Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                    <div className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Recent Registrations</h2>
                            <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>View All</button>
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'left' }}>
                                    <th style={{ padding: '1rem' }}>User</th>
                                    <th style={{ padding: '1rem' }}>Role</th>
                                    <th style={{ padding: '1rem' }}>Status</th>
                                    <th style={{ padding: '1rem' }}>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    { name: 'John Doe', email: 'john@example.com', role: 'Student', status: 'Active', date: 'Oct 24, 2023' },
                                    { name: 'Sarah Connor', email: 'sarah@example.com', role: 'Teacher', status: 'Active', date: 'Oct 24, 2023' },
                                    { name: 'Mike Ross', email: 'mike@example.com', role: 'Student', status: 'Pending', date: 'Oct 23, 2023' },
                                    { name: 'Rachel Zane', email: 'rachel@example.com', role: 'Admin', status: 'Active', date: 'Oct 22, 2023' },
                                ].map((user, i) => (
                                    <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: '500' }}>{user.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: '0.25rem',
                                                background: 'rgba(255,255,255,0.05)',
                                                fontSize: '0.75rem',
                                                border: '1px solid var(--border)'
                                            }}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span className={`status-badge ${user.status === 'Active' ? 'status-success' : 'status-warning'}`}>
                                                {user.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{user.date}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="card">
                        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', marginTop: 0 }}>System Health</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                                    <span>CPU Usage</span>
                                    <span style={{ color: '#34d399' }}>24%</span>
                                </div>
                                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
                                    <div style={{ width: '24%', height: '100%', background: '#34d399', borderRadius: '3px' }} />
                                </div>
                            </div>
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                                    <span>Memory Usage</span>
                                    <span style={{ color: '#8b5cf6' }}>58%</span>
                                </div>
                                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
                                    <div style={{ width: '58%', height: '100%', background: '#8b5cf6', borderRadius: '3px' }} />
                                </div>
                            </div>
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                                    <span>Storage</span>
                                    <span style={{ color: '#ec4899' }}>82%</span>
                                </div>
                                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
                                    <div style={{ width: '82%', height: '100%', background: '#ec4899', borderRadius: '3px' }} />
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.75rem', border: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <Database size={16} />
                                <span style={{ fontWeight: '500', fontSize: '0.9rem' }}>Database Backup</span>
                            </div>
                            <p style={{ fontSize: '0.8rem', margin: 0 }}>Last backup completed successfully at 02:00 AM.</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
