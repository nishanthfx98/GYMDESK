import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav style={{
            background: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--border)',
            padding: '1rem 0',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            backdropFilter: 'blur(10px)'
        }}>
            <div className="container flex-between">
                <Link to="/dashboard" style={{ textDecoration: 'none' }}>
                    <h2 style={{
                        background: 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        margin: 0
                    }}>
                        💪 GymFlow
                    </h2>
                </Link>

                <div className="flex gap-md" style={{ alignItems: 'center' }}>
                    <span className="text-muted">
                        {user?.profile?.name || user?.email}
                    </span>
                    <span className="badge badge-primary">
                        {user?.role}
                    </span>
                    <button onClick={logout} className="btn btn-secondary">
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
