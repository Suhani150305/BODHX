import { useAuth } from '../../context/AuthContext';
import { BookOpen, Users, Clock, Calendar, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TeacherDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
            {/* Sidebar */}
            <div style={{ width: '250px', backgroundColor: 'white', padding: '2rem', display: 'flex', flexDirection: 'column', borderRight: '1px solid #e5e7eb' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '3rem' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <BookOpen size={18} color="white" />
                    </div>
                    <span style={{ fontWeight: '700', fontSize: '1.25rem', color: '#1f2937' }}>Bodhx LMS</span>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
                    <div style={{ padding: '0.75rem 1rem', backgroundColor: '#e5e7eb', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '500', color: '#1f2937' }}>Dashboard</div>
                    <div style={{ padding: '0.75rem 1rem', cursor: 'pointer', color: '#6b7280' }}>My Classes</div>
                    <div style={{ padding: '0.75rem 1rem', cursor: 'pointer', color: '#6b7280' }}>Students</div>
                    <div style={{ padding: '0.75rem 1rem', cursor: 'pointer', color: '#6b7280' }}>Assignments</div>
                    <div style={{ padding: '0.75rem 1rem', cursor: 'pointer', color: '#6b7280' }}>Schedule</div>
                </nav>

                <button
                    onClick={handleLogout}
                    style={{
                        marginTop: 'auto',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.75rem 1rem',
                        backgroundColor: '#fee2e2',
                        color: '#ef4444',
                        border: 'none',
                        borderRadius: '0.5rem',
                        cursor: 'pointer',
                        fontWeight: '600'
                    }}>
                    <LogOut size={18} />
                    Sign Out
                </button>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1, padding: '2rem' }}>
                <header style={{ marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#111827' }}>Welcome, {user?.name || 'Teacher'}!</h1>
                    <p style={{ color: '#6b7280' }}>Manage your classes and students efficiently.</p>
                </header>

                {/* Stats Row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '1rem', backgroundColor: '#e0e7ff', borderRadius: '0.75rem' }}>
                            <BookOpen color="#4f46e5" />
                        </div>
                        <div>
                            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Active Classes</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827' }}>4</div>
                        </div>
                    </div>
                    <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '1rem', backgroundColor: '#fce7f3', borderRadius: '0.75rem' }}>
                            <Users color="#db2777" />
                        </div>
                        <div>
                            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Total Students</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827' }}>128</div>
                        </div>
                    </div>
                    <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '1rem', backgroundColor: '#d1fae5', borderRadius: '0.75rem' }}>
                            <Clock color="#059669" />
                        </div>
                        <div>
                            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Hours This Week</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827' }}>18</div>
                        </div>
                    </div>
                </div>

                {/* Upcoming Classes */}
                <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1.5rem', color: '#111827' }}>Today's Schedule</h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '0.5rem' }}>
                            <div style={{ padding: '0.75rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem', marginRight: '1rem' }}>
                                <Calendar size={20} color="#4b5563" />
                            </div>
                            <div style={{ flex: 1 }}>
                                <h4 style={{ margin: 0, fontWeight: '600', color: '#1f2937' }}>Physics - Grade 11</h4>
                                <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>10:00 AM - 11:30 AM • Room 302</p>
                            </div>
                            <button style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer' }}>Start Class</button>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '0.5rem' }}>
                            <div style={{ padding: '0.75rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem', marginRight: '1rem' }}>
                                <Calendar size={20} color="#4b5563" />
                            </div>
                            <div style={{ flex: 1 }}>
                                <h4 style={{ margin: 0, fontWeight: '600', color: '#1f2937' }}>Mathematics - Grade 10</h4>
                                <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>01:00 PM - 02:30 PM • Room 205</p>
                            </div>
                            <button style={{ padding: '0.5rem 1rem', backgroundColor: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db', borderRadius: '0.375rem', cursor: 'pointer' }}>View Plan</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
