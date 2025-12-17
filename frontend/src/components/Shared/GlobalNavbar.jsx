import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import gymLogo from '../../assets/gymdesk.png';

const GlobalNavbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const location = useLocation();

    return (
        <nav style={{
            background: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--border)',
            padding: '0.75rem 0', // Reduced padding slightly to accommodate logo
            position: 'sticky',
            top: 0,
            zIndex: 100,
            backdropFilter: 'blur(10px)'
        }}>
            <div className="container flex-between">
                <Link to={isAuthenticated ? "/dashboard" : "/"} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
                    <img src={gymLogo} alt="GymDesk Logo" style={{ height: '50px', objectFit: 'contain' }} />
                </Link>

                <div className="flex gap-md" style={{ alignItems: 'center' }}>
                    {isAuthenticated ? (
                        <>
                            <span className="text-muted" style={{ fontSize: '0.9rem' }}>
                                {user?.profile?.name || user?.email}
                            </span>
                            <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>
                                {user?.role}
                            </span>
                            <button onClick={logout} className="btn btn-secondary">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            {location.pathname !== '/login' && (
                                <Link to="/login" className="btn btn-secondary">
                                    Login
                                </Link>
                            )}
                            {location.pathname !== '/register' && (
                                <Link to="/register" className="btn btn-primary">
                                    Register
                                </Link>
                            )}
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default GlobalNavbar;
