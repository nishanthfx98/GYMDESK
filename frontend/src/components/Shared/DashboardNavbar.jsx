import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const DashboardNavbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    const adminLinks = [
        { path: '/dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/members', label: 'Members', icon: '👥' },
        { path: '/trainers', label: 'Trainers', icon: '💪' },
        { path: '/membership-plans', label: 'Plans', icon: '📋' },
        { path: '/payments', label: 'Payments', icon: '💳' },
        { path: '/attendance', label: 'Attendance', icon: '📅' },
        { path: '/classes', label: 'Schedule Timings', icon: '⏰' },
        { path: '/workout-plans', label: 'Workouts', icon: '📝' }
    ];

    const trainerLinks = [
        { path: '/dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/my-members', label: 'My Members', icon: '👥' },
        { path: '/attendance', label: 'Attendance', icon: '📅' },
        { path: '/classes', label: 'Schedule Timings', icon: '⏰' },
        { path: '/workout-plans', label: 'Workout Plans', icon: '📝' }
    ];

    const memberLinks = [
        { path: '/dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/my-attendance', label: 'My Attendance', icon: '📅' },
        { path: '/my-payments', label: 'My Payments', icon: '💳' },
        { path: '/my-classes', label: 'My Timings', icon: '⏰' },
        { path: '/my-workouts', label: 'My Workouts', icon: '📝' }
    ];

    let links = [];
    if (user?.role === 'admin') links = adminLinks;
    else if (user?.role === 'trainer') links = trainerLinks;
    else if (user?.role === 'member') links = memberLinks;

    return (
        <nav style={{
            background: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--border)',
            padding: '0.75rem 0'
        }}>
            <div className="container">
                <div style={{
                    display: 'flex',
                    gap: '0.5rem',
                    overflowX: 'auto',
                    paddingBottom: '0.25rem'
                }}>
                    {links.map(link => (
                        <Link
                            key={link.path}
                            to={link.path}
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: 'var(--radius-md)',
                                textDecoration: 'none',
                                color: isActive(link.path) ? 'var(--primary)' : 'var(--text-secondary)',
                                background: isActive(link.path) ? 'var(--blue-light)' : 'transparent',
                                border: isActive(link.path) ? '1px solid var(--primary)' : '1px solid transparent',
                                fontSize: '0.875rem',
                                fontWeight: isActive(link.path) ? 600 : 400,
                                whiteSpace: 'nowrap',
                                transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive(link.path)) {
                                    e.target.style.background = 'var(--bg-tertiary)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive(link.path)) {
                                    e.target.style.background = 'transparent';
                                }
                            }}
                        >
                            <span style={{ marginRight: '0.5rem' }}>{link.icon}</span>
                            {link.label}
                        </Link>
                    ))}
                </div>
            </div>
        </nav>
    );
};

export default DashboardNavbar;
