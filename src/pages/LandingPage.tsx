import Navbar from "../components/Navbar";
import { BookOpen, Users, Award, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

const features = [
    {
        icon: <BookOpen size={22} />,
        title: "Rich Course Library",
        desc: "Access thousands of curated courses across BSEB, CBSE, JAC, and UP Board syllabuses.",
    },
    {
        icon: <Users size={22} />,
        title: "Institute Management",
        desc: "Register your institute and manage students, courses, and teachers from one dashboard.",
    },
    {
        icon: <TrendingUp size={22} />,
        title: "Track Progress",
        desc: "Monitor learning outcomes with detailed analytics and progress reports.",
    },
    {
        icon: <Award size={22} />,
        title: "Certifications",
        desc: "Earn certificates upon course completion recognized by partnered institutions.",
    },
];

export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />

            {/* ── Hero ── */}
            <section className="landing-hero">
                <h1 className="landing-title">
                    Welcome to <span>Bodhx LMS</span>
                </h1>
                <p className="landing-subtitle">
                    Empowering students and institutes with world-class learning tools and
                    resources. Join us today to transform your educational journey.
                </p>
                <div className="landing-cta">
                    <button
                        className="btn btn-primary"
                        style={{ padding: '0.9rem 2.25rem', fontSize: '1rem' }}
                        onClick={() => navigate('/login')}
                    >
                        Get Started
                    </button>
                    <button
                        className="btn btn-outline"
                        style={{ padding: '0.9rem 2.25rem', fontSize: '1rem' }}
                        onClick={() => navigate('/join-us')}
                    >
                        Register Institute
                    </button>
                </div>
            </section>

            {/* ── Features ── */}
            <section className="features-section">
                <div className="features-inner">
                    <h2 className="features-title">Why Choose Bodhx?</h2>
                    <p className="features-subtitle">
                        Everything you need to manage and accelerate your learning journey.
                    </p>
                    <div className="features-grid">
                        {features.map((f, i) => (
                            <div className="feature-card" key={i}>
                                <div className="feature-icon">{f.icon}</div>
                                <h3>{f.title}</h3>
                                <p>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Footer ── */}
            <footer style={{
                textAlign: 'center',
                padding: '2rem',
                fontSize: '0.875rem',
                color: 'var(--text-muted)',
                borderTop: '1px solid var(--border)',
                background: 'white'
            }}>
                © {new Date().getFullYear()} Bodhx LMS · Empowering Education
            </footer>
        </div>
    );
}
