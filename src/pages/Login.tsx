import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { ChevronRight, Eye, EyeOff } from 'lucide-react';

export default function Login() {
    const [isRegistering, setIsRegistering] = useState(false);
    const [isForgotPassword, setIsForgotPassword] = useState(false);

    // Login State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Register State
    const [regName, setRegName] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [isOtpSent, setIsOtpSent] = useState(false);

    // Forgot Password State
    const [resetEmail, setResetEmail] = useState('');
    const [resetOtp, setResetOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [isResetOtpSent, setIsResetOtpSent] = useState(false);

    // Password Visibility State
    const [showPassword, setShowPassword] = useState(false);

    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5005/api';

    /* ── Handlers ── */
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        try {
            const response = await fetch(`${apiBase}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await response.json();
            if (response.ok) {
                login(data.user || { role: data.role, email });
                const role = data.role;
                if (role === 'student') navigate('/student-dashboard');
                else if (role === 'institute') navigate('/institute-dashboard');
                else if (role === 'teacher') navigate('/teacher-dashboard');
                else if (role === 'admin') navigate('/admin-dashboard');
                else navigate('/student-dashboard');
            } else {
                setError(data.message || data.error || 'Login failed');
            }
        } catch {
            setError('Failed to connect to server');
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        try {
            const response = await fetch(`${apiBase}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: regName, email: regEmail, password: regPassword, role: 'student' }),
            });
            const data = await response.json();
            if (response.ok) {
                setIsOtpSent(true);
                setSuccessMessage(`OTP sent to ${regEmail}`);
            } else {
                setError(data.error || 'Registration failed');
            }
        } catch {
            setError('Failed to connect to server');
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        try {
            const response = await fetch(`${apiBase}/auth/verify-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: regEmail, otp }),
            });
            const data = await response.json();
            if (response.ok) {
                setSuccessMessage('Verification Successful! Please Login.');
                setTimeout(() => {
                    setIsRegistering(false);
                    setIsOtpSent(false);
                    setOtp('');
                    setRegEmail('');
                    setRegPassword('');
                    setRegName('');
                    setSuccessMessage('');
                }, 2000);
            } else {
                setError(data.error || 'Verification failed');
            }
        } catch {
            setError('Failed to connect to server');
        }
    };

    const handleForgotPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        try {
            const response = await fetch(`${apiBase}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: resetEmail }),
            });
            const data = await response.json();
            if (response.ok) {
                setIsResetOtpSent(true);
                setSuccessMessage('Recovery code sent to email.');
            } else {
                setError(data.error || 'Request failed');
            }
        } catch {
            setError('Failed to connect to server');
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        try {
            const response = await fetch(`${apiBase}/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: resetEmail, otp: resetOtp, newPassword }),
            });
            const data = await response.json();
            if (response.ok) {
                setSuccessMessage('Password reset successful. Redirecting to login...');
                setTimeout(() => {
                    setIsForgotPassword(false);
                    setIsResetOtpSent(false);
                    setResetEmail('');
                    setResetOtp('');
                    setNewPassword('');
                    setSuccessMessage('');
                }, 2000);
            } else {
                setError(data.error || 'Reset failed');
            }
        } catch {
            setError('Failed to connect to server');
        }
    };

    /* ── Computed labels ── */
    const leftTitle = isForgotPassword
        ? 'Account Recovery'
        : isRegistering
            ? 'Start Your Journey'
            : 'Welcome Back';

    const leftSubtitle = isForgotPassword
        ? 'Recover your account access quickly and securely.'
        : isRegistering
            ? 'Create an account to access world-class learning materials.'
            : 'Access your dashboard to manage courses, track progress, and collaborate in real-time.';

    const formTitle = isForgotPassword
        ? isResetOtpSent ? 'New Password' : 'Account Recovery'
        : isRegistering
            ? isOtpSent ? 'Verify Email' : 'Student Registration'
            : 'Sign In';

    const formSubtitle = isForgotPassword
        ? isResetOtpSent
            ? 'Enter the code and your new password'
            : 'Enter your email to receive a recovery code'
        : isRegistering
            ? isOtpSent
                ? `OTP sent to ${regEmail}`
                : 'Fill in your details to create an account'
            : 'Enter your credentials to access your account';

    return (
        <div className="login-page">
            <Navbar />
            <div className="login-wrapper">
                <div className="login-card">

                    {/* ── Left Visual ── */}
                    <div className="login-visual-side">
                        <h2>{leftTitle}</h2>
                        <p style={{ marginTop: '0.75rem' }}>{leftSubtitle}</p>
                    </div>

                    {/* ── Right Form ── */}
                    <div className="login-form-side">
                        <div className="login-form-header">
                            <h1>{formTitle}</h1>
                            <p>{formSubtitle}</p>
                        </div>

                        {error && <div className="alert alert-error">{error}</div>}
                        {successMessage && <div className="alert alert-success">{successMessage}</div>}

                        {/* 1. Login Form */}
                        {!isRegistering && !isForgotPassword && (
                            <form onSubmit={handleLogin}>
                                <div className="form-group">
                                    <label className="label">Email Address</label>
                                    <input
                                        type="email"
                                        className="input-field"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        required
                                        autoFocus
                                    />
                                </div>

                                <div className="form-group" style={{ position: 'relative' }}>
                                    <label className="label">Password</label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            className="input-field"
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            required
                                            style={{ paddingRight: '2.5rem' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="forgot-link">
                                    <button type="button" onClick={() => setIsForgotPassword(true)}>
                                        Forgot Password?
                                    </button>
                                </div>

                                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.9rem', fontSize: '1rem' }}>
                                    Sign In <ChevronRight size={18} />
                                </button>

                                <div className="login-footer-links">
                                    <span>
                                        Don't have an account?{' '}
                                        <button type="button" className="link-btn" onClick={() => setIsRegistering(true)}>
                                            Register
                                        </button>
                                    </span>
                                    <span>
                                        Are you an Institute?{' '}
                                        <button type="button" className="link-btn" onClick={() => navigate('/join-us')}>
                                            Join Us
                                        </button>
                                    </span>
                                </div>
                            </form>
                        )}

                        {/* 2. Forgot Password */}
                        {isForgotPassword && !isResetOtpSent && (
                            <form onSubmit={handleForgotPassword}>
                                <div className="form-group">
                                    <label className="label">Email Address</label>
                                    <input
                                        type="email"
                                        className="input-field"
                                        placeholder="name@example.com"
                                        value={resetEmail}
                                        onChange={e => setResetEmail(e.target.value)}
                                        required
                                        autoFocus
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.9rem', fontSize: '1rem' }}>
                                    Send Recovery Code
                                </button>
                                <div className="login-footer-links" style={{ marginTop: '1.5rem' }}>
                                    <button type="button" className="link-btn" style={{ color: 'var(--text-muted)', fontWeight: 500 }} onClick={() => setIsForgotPassword(false)}>
                                        ← Back to Login
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* 3. Reset Password */}
                        {isForgotPassword && isResetOtpSent && (
                            <form onSubmit={handleResetPassword}>
                                <div className="form-group">
                                    <label className="label">One-Time Password</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        placeholder="123456"
                                        value={resetOtp}
                                        onChange={e => setResetOtp(e.target.value)}
                                        required
                                        maxLength={6}
                                        autoFocus
                                    />
                                </div>
                                <div className="form-group" style={{ position: 'relative' }}>
                                    <label className="label">New Password</label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            className="input-field"
                                            placeholder="New password"
                                            value={newPassword}
                                            onChange={e => setNewPassword(e.target.value)}
                                            required
                                            style={{ paddingRight: '2.5rem' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.9rem', fontSize: '1rem' }}>
                                    Reset Password
                                </button>
                            </form>
                        )}

                        {/* 4. Register */}
                        {isRegistering && !isOtpSent && (
                            <form onSubmit={handleRegister}>
                                <div className="form-group">
                                    <label className="label">Full Name</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        placeholder="John Doe"
                                        value={regName}
                                        onChange={e => setRegName(e.target.value)}
                                        required
                                        autoFocus
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="label">Email Address</label>
                                    <input
                                        type="email"
                                        className="input-field"
                                        placeholder="name@example.com"
                                        value={regEmail}
                                        onChange={e => setRegEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="form-group" style={{ position: 'relative' }}>
                                    <label className="label">Password</label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            className="input-field"
                                            placeholder="Create a password"
                                            value={regPassword}
                                            onChange={e => setRegPassword(e.target.value)}
                                            required
                                            style={{ paddingRight: '2.5rem' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', marginBottom: '1.25rem' }}>
                                    Register as Student
                                </button>
                                <div className="login-footer-links">
                                    <span>
                                        Already have an account?{' '}
                                        <button type="button" className="link-btn" onClick={() => setIsRegistering(false)}>
                                            Sign In
                                        </button>
                                    </span>
                                </div>
                            </form>
                        )}

                        {/* 5. OTP Verification */}
                        {isRegistering && isOtpSent && (
                            <form onSubmit={handleVerifyOtp}>
                                <div className="form-group">
                                    <label className="label">One-Time Password</label>
                                    <input
                                        autoFocus
                                        type="text"
                                        className="input-field"
                                        placeholder="123456"
                                        value={otp}
                                        onChange={e => setOtp(e.target.value)}
                                        required
                                        maxLength={6}
                                        style={{ letterSpacing: '0.5rem', textAlign: 'center', fontSize: '1.5rem' }}
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', marginBottom: '1.25rem' }}>
                                    Verify & Complete
                                </button>
                                <div className="login-footer-links">
                                    <button
                                        type="button"
                                        className="link-btn"
                                        onClick={async () => {
                                            setSuccessMessage('');
                                            setError('');
                                            try {
                                                const res = await fetch(`${apiBase}/auth/resend-otp`, {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({ email: regEmail }),
                                                });
                                                if (res.ok) setSuccessMessage('New OTP sent!');
                                                else setError('Failed to resend OTP');
                                            } catch {
                                                setError('Network error');
                                            }
                                        }}
                                    >
                                        Resend Code
                                    </button>
                                    <button
                                        type="button"
                                        className="link-btn"
                                        style={{ color: 'var(--text-muted)', fontWeight: 500 }}
                                        onClick={() => setIsOtpSent(false)}
                                    >
                                        Change Email
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
