import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { BookOpen, Menu, X, ChevronDown } from "lucide-react";

export default function Navbar() {
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [materialsOpen, setMaterialsOpen] = useState(false);

    const closeMobile = () => {
        setMobileOpen(false);
        setMaterialsOpen(false);
    };

    return (
        <nav className="navbar">
            {/* Brand */}
            <div className="navbar-brand" onClick={() => navigate('/')}>
                <div className="navbar-logo">
                    <BookOpen size={18} color="white" />
                </div>
                <span className="navbar-brand-name">Bodhx LMS</span>
            </div>

            {/* Desktop Links */}
            <div className={`navbar-links${mobileOpen ? ' open' : ''}`}>
                <Link to="/" className="navbar-link" onClick={closeMobile}>Home</Link>
                <Link to="/institutes" className="navbar-link" onClick={closeMobile}>Institutes</Link>

                {/* Materials Dropdown */}
                <div
                    className="navbar-dropdown"
                    onMouseEnter={() => setMaterialsOpen(true)}
                    onMouseLeave={() => setMaterialsOpen(false)}
                    onClick={() => setMaterialsOpen(o => !o)}
                >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        Materials <ChevronDown size={14} />
                    </span>
                    {materialsOpen && (
                        <div className="navbar-dropdown-menu">
                            <Link to="/materials/bseb" className="navbar-dropdown-item" onClick={closeMobile}>BSEB</Link>
                            <Link to="/materials/cbse" className="navbar-dropdown-item" onClick={closeMobile}>CBSE</Link>
                            <Link to="/materials/jac" className="navbar-dropdown-item" onClick={closeMobile}>JAC (Jharkhand Academic Council)</Link>
                            <Link to="/materials/up-board" className="navbar-dropdown-item" onClick={closeMobile}>UP Board</Link>
                        </div>
                    )}
                </div>

                <Link to="/join-us" className="navbar-link" onClick={closeMobile}>Join Us</Link>

                <button
                    className="btn btn-primary"
                    style={{ padding: '0.5rem 1.5rem', fontSize: '0.9rem' }}
                    onClick={() => { navigate('/login'); closeMobile(); }}
                >
                    Login
                </button>
            </div>

            {/* Mobile Hamburger */}
            <button
                className="navbar-toggle"
                onClick={() => setMobileOpen(o => !o)}
                aria-label="Toggle menu"
            >
                {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
        </nav>
    );
}
