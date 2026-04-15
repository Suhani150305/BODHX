import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Upload } from 'lucide-react';

export default function InstituteRegister() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        coachingName: '',
        ownerName: '',
        email: '',
        phone: '',
        address: '',
        description: '',
        password: '',
        confirmPassword: '',
        image: '' // Base64 string
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [fileName, setFileName] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFileName(file.name);
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, image: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setIsLoading(true);
        try {
            const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5005/api';
            const res = await fetch(`${apiBase}/auth/join-us`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.coachingName,
                    role: 'institute',
                    ...formData
                })
            });

            const data = await res.json();
            if (res.ok) {
                alert("Institute Registered Successfully! Please Login.");
                navigate('/login');
            } else {
                setError(data.error || "Registration failed");
            }

        } catch (err) {
            setError("Failed to connect to server");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <Navbar />
            <div style={{ maxWidth: '800px', margin: '3rem auto', padding: '2rem', backgroundColor: 'white', borderRadius: '1rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>Join Us and Grow with Us!</h2>
                    <p style={{ color: '#6b7280' }}>Fill out the form below to join our coaching platform.</p>
                </div>

                {error && <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.5rem' }}>

                    <div>
                        <label className="label">Coaching Center Name</label>
                        <input name="coachingName" className="input-field" required onChange={handleChange} />
                    </div>

                    <div>
                        <label className="label">Coaching Owner Name</label>
                        <input name="ownerName" className="input-field" required onChange={handleChange} />
                    </div>

                    <div>
                        <label className="label">Email Address</label>
                        <input name="email" type="email" className="input-field" required onChange={handleChange} />
                    </div>

                    <div>
                        <label className="label">Phone Number</label>
                        <input name="phone" className="input-field" required onChange={handleChange} />
                    </div>

                    <div>
                        <label className="label">Address</label>
                        <input name="address" className="input-field" required onChange={handleChange} />
                    </div>

                    <div>
                        <label className="label">Description</label>
                        <textarea name="description" className="input-field" style={{ minHeight: '100px' }} onChange={handleChange} />
                    </div>

                    <div>
                        <label className="label">Upload Image For Coaching</label>
                        <div
                            style={{ border: '2px dashed #d1d5db', padding: '2rem', borderRadius: '0.5rem', textAlign: 'center', cursor: 'pointer', position: 'relative' }}
                            onClick={() => document.getElementById('file-upload')?.click()}
                        >
                            <input
                                id="file-upload"
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={handleFileChange}
                            />
                            <Upload style={{ margin: '0 auto', color: '#9ca3af' }} />
                            <p style={{ marginTop: '0.5rem', color: '#6b7280', fontSize: '0.875rem' }}>
                                {fileName ? `Selected: ${fileName}` : "Click to upload image"}
                            </p>
                            {formData.image && (
                                <img src={formData.image} alt="Preview" style={{ marginTop: '1rem', maxHeight: '150px', maxWidth: '100%', borderRadius: '0.5rem' }} />
                            )}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label className="label">Password</label>
                            <input name="password" type="password" className="input-field" required onChange={handleChange} />
                        </div>
                        <div>
                            <label className="label">Confirm Password</label>
                            <input name="confirmPassword" type="password" className="input-field" required onChange={handleChange} />
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }} disabled={isLoading}>
                        {isLoading ? "Submitting..." : "Submit"}
                    </button>

                </form>
            </div>
        </div>
    );
}
