import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
    BookOpen, Clock, TrendingUp, LogOut, Navigation,
    FileText, HelpCircle, Layers, FileDigit, Book,
    History, UserCircle, Menu
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// Interfaces for our data
interface Institute {
    _id: string;
    coachingName?: string;
    name: string;
    email: string;
    phone?: string;
    image?: string;
    description?: string;
    followers?: string[];
}

interface Document {
    _id: string;
    title: string;
    type: string;
    fileData: string;
    uploadedBy: Institute | string;
    createdAt: string;
}

export default function StudentDashboard() {
    const { user, login, logout } = useAuth();
    const navigate = useNavigate();

    // Active tab state
    const [activeTab, setActiveTab] = useState('Home');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [selectedInstitute, setSelectedInstitute] = useState<Institute | null>(null);

    // Data state for Institutes
    const [institutes, setInstitutes] = useState<Institute[]>([]);
    const [loadingInstitutes, setLoadingInstitutes] = useState(false);

    // Followed Institutes State
    const [followedInstitutes, setFollowedInstitutes] = useState<Institute[]>([]);

    // Content State
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loadingDocuments, setLoadingDocuments] = useState(false);
    
    // Inquiries/Activity State
    const [myInquiries, setMyInquiries] = useState<any[]>([]);
    const [loadingInquiries, setLoadingInquiries] = useState(false);
    
    // Real Stats State
    const [studentStats, setStudentStats] = useState({ enrolledCourses: 0, hoursLearned: 0, avgScore: 0 });

    // Profile state
    const [profileImage, setProfileImage] = useState<string | null>(user?.image || null);

    // Chat UI State
    const [selectedChat, setSelectedChat] = useState<string | null>(null);
    const [chatMessages, setChatMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');

    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5005/api';

    useEffect(() => {
        if (activeTab === 'Home') {
            fetchStudentStats();
        } else if (activeTab === 'Institutes') {
            fetchInstitutes();
            setSelectedInstitute(null);
        } else if (activeTab === 'Account' || activeTab === 'Activity') {
            fetchFollowedInstitutes();
            fetchMyInquiries();
        } else if (['Notes', 'QuestionBank', 'ModelPapers', 'Books', 'PYQ'].includes(activeTab)) {
            const typeMap: Record<string, string> = {
                'Notes': 'Upload Notes',
                'QuestionBank': 'Upload Question Bank',
                'ModelPapers': 'Upload Model Papers',
                'Books': 'Upload Books',
                'PYQ': 'Upload PYQ'
            };
            fetchDocuments(typeMap[activeTab]);
        }
    }, [activeTab, user?.email]);

    useEffect(() => {
        if (selectedChat) {
            fetchChatMessages(selectedChat);
            const interval = setInterval(() => fetchChatMessages(selectedChat), 5000);
            return () => clearInterval(interval);
        }
    }, [selectedChat]);

    const fetchStudentStats = async () => {
        if (!user?.email) return;
        try {
            const res = await axios.get(`${apiBase}/student/stats/${user.email}`);
            setStudentStats(res.data);
        } catch (error) {
            console.error("Error fetching student stats", error);
        }
    };

    const fetchMyInquiries = async () => {
        if (!user?.email) return;
        try {
            setLoadingInquiries(true);
            const res = await axios.get(`${apiBase}/student/my-inquiries/${user.email}`);
            setMyInquiries(res.data);
        } catch (error) {
            console.error("Error fetching my inquiries", error);
        } finally {
            setLoadingInquiries(false);
        }
    };

    const fetchFollowedInstitutes = async () => {
        if (!user?.email) return;
        try {
            const res = await axios.get(`${apiBase}/student/followed-institute/${user.email}`);
            setFollowedInstitutes(res.data.followingInstitutes || []);
        } catch (error) {
            console.error("Error fetching followed institutes", error);
        }
    };

    const fetchDocuments = async (type: string) => {
        if (!user?.email) return;
        try {
            setLoadingDocuments(true);
            const res = await axios.get<Document[]>(`${apiBase}/documents/followed-content/${user.email}/${type}`);
            setDocuments(res.data);
        } catch (error) {
            console.error(`Error fetching ${type}`, error);
        } finally {
            setLoadingDocuments(false);
        }
    };

    const handleFollow = async () => {
        if (!user?.email || !selectedInstitute) return;

        const isFollowing = user.followingInstitutes?.includes(selectedInstitute._id);

        if (isFollowing) {
            return handleUnfollow(selectedInstitute._id);
        }

        try {
            const res = await axios.post(`${apiBase}/student/follow-institute`, {
                email: user.email,
                instituteId: selectedInstitute._id
            });
            alert(res.data.message);
            login({
                ...user,
                followingInstitutes: res.data.followingInstitutes
            });
            fetchFollowedInstitutes();
        } catch (error) {
            console.error("Error following institute", error);
            alert("Failed to follow institute.");
        }
    };

    const handleUnfollow = async (instituteId?: string) => {
        if (!user?.email) return;
        const targetId = instituteId || selectedInstitute?._id;
        if (!targetId) return;

        const confirmUnfollow = window.confirm("Unfollow this institute?");
        if (!confirmUnfollow) return;

        try {
            const res = await axios.post(`${apiBase}/student/unfollow-institute`, {
                email: user.email,
                instituteId: targetId
            });
            alert(res.data.message);
            login({
                ...user,
                followingInstitutes: res.data.followingInstitutes
            });
            fetchFollowedInstitutes();
        } catch (error) {
            console.error("Error unfollowing institute", error);
            alert("Failed to unfollow institute.");
        }
    };

    const handleEnroll = async () => {
        if (!user?.email || !selectedInstitute) return;
        try {
            const res = await axios.post(`${apiBase}/student/enroll`, {
                email: user.email,
                instituteId: selectedInstitute._id
            });
            alert(res.data.message);
        } catch (error) {
            console.error("Error enrolling", error);
            alert("Failed to enroll.");
        }
    };

    const handleContact = async () => {
        if (!user?.email || !selectedInstitute) return;
        const message = window.prompt("Enter your message to the institute:");
        if (!message) return;
        
        try {
            const res = await axios.post(`${apiBase}/student/contact`, {
                email: user.email,
                instituteId: selectedInstitute._id,
                message
            });
            alert(res.data.message);
        } catch (error) {
            console.error("Error contacting", error);
            alert("Failed to send message.");
        }
    };

    const fetchInstitutes = async () => {
        try {
            setLoadingInstitutes(true);
            const res = await axios.get<Institute[]>(`${apiBase}/auth/institutes`);
            setInstitutes(res.data);
        } catch (error) {
            console.error("Error fetching institutes", error);
        } finally {
            setLoadingInstitutes(false);
        }
    };

    const fetchChatMessages = async (instId: string) => {
        try {
            const res = await axios.get(`${apiBase}/student/messages/${user?.email}/${instId}`);
            setChatMessages(res.data);
        } catch (error) {
            console.error("Error fetching chat", error);
        }
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || !selectedChat) return;
        try {
            await axios.post(`${apiBase}/student/messages/send`, {
                senderEmail: user?.email,
                receiverId: selectedChat,
                content: newMessage
            });
            setNewMessage('');
            fetchChatMessages(selectedChat);
        } catch (error) {
            console.error("Error sending", error);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Handle Profile Image Upload
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64Image = reader.result as string;
                setProfileImage(base64Image);

                if (user?.email) {
                    try {
                        const res = await axios.put(`${apiBase}/auth/profile-image`, {
                            email: user.email,
                            image: base64Image
                        });
                        if (res.data.image) {
                            login({ ...user, image: res.data.image });
                        }
                    } catch (error) {
                        console.error("Error uploading profile image", error);
                    }
                }
            };
            reader.readAsDataURL(file);
        }
    };

    // Sidebar Items
    const navItems = [
        { id: 'Home', label: 'Home', icon: <BookOpen size={18} /> },
        { id: 'Institutes', label: 'Institutes', icon: <Navigation size={18} /> },
        { id: 'Quiz', label: 'Quiz', icon: <HelpCircle size={18} /> },
        { id: 'QuestionBank', label: 'QuestionBank', icon: <Layers size={18} /> },
        { id: 'ModelPapers', label: 'ModelPapers', icon: <FileDigit size={18} /> },
        { id: 'Notes', label: 'Notes', icon: <FileText size={18} /> },
        { id: 'Books', label: 'Books', icon: <Book size={18} /> },
        { id: 'PYQ', label: 'Previous Year Question Paper', icon: <History size={18} /> },
        { id: 'Activity', label: 'My Activity', icon: <Clock size={18} /> },
        { id: 'Account', label: 'Account', icon: <UserCircle size={18} /> },
    ];

    // Sub-renderers for different tabs
    const renderHome = () => (
        <>
            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '1rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '0.75rem' }}>
                        <BookOpen color="#6366f1" />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Enrolled Courses</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text)' }}>{studentStats.enrolledCourses}</div>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '1rem', backgroundColor: 'rgba(236, 72, 153, 0.1)', borderRadius: '0.75rem' }}>
                        <Clock color="#ec4899" />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Hours Learned</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text)' }}>{studentStats.hoursLearned || 0}</div>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '1rem', backgroundColor: 'rgba(52, 211, 153, 0.1)', borderRadius: '0.75rem' }}>
                        <TrendingUp color="#10b981" />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Average Score</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text)' }}>{studentStats.avgScore || 0}%</div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                {/* Course Progress */}
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Current Courses</h3>
                        <button className="btn btn-primary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }} onClick={() => alert("Coming soon!")}>View All</button>
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                            <span style={{ fontWeight: 500 }}>Advanced Mathematics</span>
                            <span style={{ color: 'var(--text-secondary)' }}>75% Complete</span>
                        </div>
                        <div style={{ height: '8px', backgroundColor: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: '75%', backgroundColor: '#6366f1' }}></div>
                        </div>
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                            <span style={{ fontWeight: 500 }}>Computer Science 101</span>
                            <span style={{ color: 'var(--text-secondary)' }}>90% Complete</span>
                        </div>
                        <div style={{ height: '8px', backgroundColor: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: '90%', backgroundColor: '#ec4899' }}></div>
                        </div>
                    </div>

                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                            <span style={{ fontWeight: 500 }}>Physics Mechanics</span>
                            <span style={{ color: 'var(--text-secondary)' }}>45% Complete</span>
                        </div>
                        <div style={{ height: '8px', backgroundColor: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: '45%', backgroundColor: '#3b82f6' }}></div>
                        </div>
                    </div>
                </div>

                {/* Upcoming */}
                <div className="card">
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1.5rem' }}>Upcoming</h3>

                    <div style={{ borderLeft: '3px solid #ef4444', paddingLeft: '1rem', marginBottom: '1.5rem' }}>
                        <div style={{ fontWeight: '600' }}>Math Assignment</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Today, 5:00 PM</div>
                    </div>

                    <div style={{ borderLeft: '3px solid #3b82f6', paddingLeft: '1rem', marginBottom: '1.5rem' }}>
                        <div style={{ fontWeight: '600' }}>Physics Quiz</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Tomorrow, 10:00 AM</div>
                    </div>

                    <div style={{ borderLeft: '3px solid #f59e0b', paddingLeft: '1rem' }}>
                        <div style={{ fontWeight: '600' }}>History Essay</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Feb 15, 11:59 PM</div>
                    </div>
                </div>
            </div>
        </>
    );

    const renderInstitutes = () => {
        if (selectedInstitute) {
            return (
                <div className="fade-in">
                    <button className="btn btn-outline" onClick={() => setSelectedInstitute(null)} style={{ marginBottom: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        &larr; Back to Institutes
                    </button>
                    <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2rem' }}>
                            <div style={{
                                width: '120px', height: '120px', borderRadius: '50%', backgroundColor: 'var(--primary-light)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '3px solid var(--primary)'
                            }}>
                                {selectedInstitute.image ? (
                                    <img src={selectedInstitute.image} alt={selectedInstitute.coachingName || selectedInstitute.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <Navigation size={48} color="var(--primary)" />
                                )}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                                        {selectedInstitute.coachingName || selectedInstitute.name}
                                    </h1>
                                    <button
                                        className={`btn ${user?.followingInstitutes?.includes(selectedInstitute._id) ? 'btn-outline' : 'btn-primary'}`}
                                        onClick={handleFollow}
                                    >
                                        {user?.followingInstitutes?.includes(selectedInstitute._id) ? 'Following' : 'Follow'}
                                    </button>
                                </div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>{selectedInstitute.email}</p>
                            </div>
                        </div>

                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Institute Details</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <div>
                                <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Phone Number</strong>
                                <span>{selectedInstitute.phone || 'Not Provided'}</span>
                            </div>
                            <div>
                                <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Address</strong>
                                <span>{/* Using any available address field from backend if requested, else placeholder */} Not Provided</span>
                            </div>
                            <div style={{ gridColumn: 'span 2' }}>
                                <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Description</strong>
                                <p style={{ marginTop: '0.25rem' }}>This institute has not provided a description yet.</p>
                            </div>
                        </div>

                        <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                            <button className="btn btn-primary" onClick={handleEnroll}>Enroll Now</button>
                            <button className="btn btn-outline" onClick={handleContact}>Contact Institute</button>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="fade-in">
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Registered Institutes</h2>
                {loadingInstitutes ? (
                    <p>Loading institutes...</p>
                ) : institutes.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No institutes registered yet.</p>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        {institutes.map((inst) => (
                            <div key={inst._id} className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '2rem' }}>
                                <div style={{
                                    width: '80px', height: '80px', borderRadius: '50%', marginBottom: '1rem', backgroundColor: 'var(--primary-light)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '2px solid var(--primary)'
                                }}>
                                    {inst.image ? (
                                        <img src={inst.image} alt={inst.coachingName || inst.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <Navigation size={32} color="var(--primary)" />
                                    )}
                                </div>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                                    {inst.coachingName || inst.name}
                                </h3>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                    {inst.email}
                                </p>
                                <button className="btn btn-outline" style={{ width: '100%', marginTop: 'auto' }} onClick={() => setSelectedInstitute(inst)}>
                                    View Details
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    const renderActivity = () => (
        <div className="fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>My Activity</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
                {/* Followed Institutes */}
                <div className="card">
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Institutes You Follow</h3>
                    {followedInstitutes.length > 0 ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                            {followedInstitutes.map((inst) => (
                                <div key={inst._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', backgroundColor: 'var(--bg)', borderRadius: '0.75rem', border: '1px solid var(--border)' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                                        {inst.image ? <img src={inst.image} alt={inst.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Navigation size={20} color="var(--primary)" />}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>{inst.coachingName || inst.name}</h4>
                                        <button className="btn btn-outline" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', marginTop: '0.25rem' }} onClick={() => { setActiveTab('Institutes'); setSelectedInstitute(inst); }}>View</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: 'var(--text-secondary)' }}>You are not following any institute yet. <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={() => setActiveTab('Institutes')}>Find Institutes</button></p>
                    )}
                </div>

                {/* Inquiry Status */}
                <div className="card">
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>Recent Inquiries & Enrollments</h3>
                    {loadingInquiries ? (
                        <p>Loading inquiries...</p>
                    ) : myInquiries.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>No recent inquiries.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {myInquiries.map((item) => (
                                <div key={item._id} style={{ padding: '1rem', backgroundColor: 'var(--bg)', borderRadius: '0.75rem', border: '1px solid var(--border)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <span style={{ fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--primary)', textTransform: 'uppercase' }}>{item.type}</span>
                                                {item.status === 'approved' && (
                                                    <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem', borderRadius: '4px', backgroundColor: '#dcfce7', color: '#166534', fontWeight: 'bold' }}>APPROVED</span>
                                                )}
                                            </div>
                                            <h4 style={{ fontSize: '1rem', fontWeight: 'bold' }}>{item.institute?.coachingName || item.institute?.name}</h4>
                                        </div>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(item.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    {item.message && <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', padding: '0.5rem', backgroundColor: 'white', borderRadius: '0.25rem' }}><strong>You:</strong> "{item.message}"</p>}
                                    {item.reply ? (
                                        <div style={{ marginTop: '0.75rem', padding: '0.75rem', backgroundColor: '#f0fdf4', borderRadius: '0.5rem', borderLeft: '4px solid #16a34a' }}>
                                            <p style={{ fontSize: '0.85rem', color: '#14532d' }}><strong>Institute:</strong> {item.reply}</p>
                                        </div>
                                    ) : (
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '0.5rem' }}>Waiting for response...</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    const renderAccount = () => (
        <div className="fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Account & Profile</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
                {/* Profile Card */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem' }}>
                    <div style={{
                        width: '100px', height: '100px', borderRadius: '50%',
                        backgroundColor: 'var(--primary-light)', border: '4px solid var(--primary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
                        position: 'relative', marginBottom: '1rem', cursor: 'pointer'
                    }} onClick={() => document.getElementById('profileUpload')?.click()}>
                        {profileImage ? (
                            <img src={profileImage} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <UserCircle size={48} color="var(--primary)" />
                        )}
                    </div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.25rem' }}>{user?.name}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{user?.email}</p>
                    <button className="btn btn-outline" style={{ marginTop: '1rem', width: '100%' }} onClick={() => alert("Profile editing coming soon!")}>Edit Profile</button>
                    <button className="btn btn-outline" style={{ marginTop: '0.5rem', width: '100%', color: '#ef4444', borderColor: '#ef4444' }} onClick={logout}>Logout</button>
                </div>

                {/* Info Card */}
                <div className="card">
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Platform Info</h3>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        <div style={{ padding: '1rem', backgroundColor: 'var(--bg)', borderRadius: '0.5rem' }}>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Welcome to Bodhx LMS. Here you can track your courses, follow institutes, and communicate with teachers directly.</p>
                        </div>
                        <div style={{ padding: '1rem', backgroundColor: 'var(--primary-light)', borderRadius: '0.5rem' }}>
                            <p style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: '500' }}>Stay tuned for new features like live classes and interactive quizzes!</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderComingSoon = (title: string) => (
        <div className="card fade-in" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <Layers size={48} color="var(--primary)" style={{ margin: '0 auto 1.5rem auto', opacity: 0.5 }} />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{title}</h2>
            <p style={{ color: 'var(--text-secondary)' }}>This module is currently under development. Check back soon!</p>
        </div>
    );

    const renderContentList = (title: string) => (
        <div className="fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>{title}</h2>
            {loadingDocuments ? (
                <p>Loading {title.toLowerCase()}...</p>
            ) : documents.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <p style={{ color: 'var(--text-secondary)' }}>No {title.toLowerCase()} available from your followed institutes.</p>
                    <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => setActiveTab('Institutes')}>Browse Institutes</button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {documents.map((doc) => (
                        <div key={doc._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ padding: '0.75rem', backgroundColor: 'var(--primary-light)', borderRadius: '0.5rem' }}>
                                    <FileText color="var(--primary)" size={24} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h3 style={{ fontWeight: '600', fontSize: '1.1rem' }}>{doc.title}</h3>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        From: {typeof doc.uploadedBy === 'object' ? (doc.uploadedBy.coachingName || doc.uploadedBy.name) : 'Institute'}
                                    </p>
                                </div>
                            </div>
                            <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    {new Date(doc.createdAt).toLocaleDateString()}
                                </span>
                                <button className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => {
                                    const win = window.open();
                                    if (win) win.document.write(`<iframe src="${doc.fileData}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                                }}>
                                    View Document
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    const renderMessages = () => {
        return (
            <div className="card fade-in" style={{ height: '70vh', border: '1px solid var(--border)', display: 'flex', gap: '0', padding: '0', overflow: 'hidden' }}>
                {/* Contacts Sidebar */}
                <div style={{ width: '280px', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', backgroundColor: '#f9fafb' }}>
                    <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
                        <h3 style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Institutes</h3>
                    </div>
                    <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem' }}>
                        {followedInstitutes.map(inst => (
                            <div 
                                key={inst._id}
                                onClick={() => setSelectedChat(inst._id)}
                                style={{
                                    padding: '1rem',
                                    borderRadius: '0.75rem',
                                    cursor: 'pointer',
                                    backgroundColor: selectedChat === inst._id ? 'white' : 'transparent',
                                    border: selectedChat === inst._id ? '1px solid var(--border)' : '1px solid transparent',
                                    boxShadow: selectedChat === inst._id ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '1rem',
                                    marginBottom: '0.5rem',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: selectedChat === inst._id ? 'var(--primary)' : 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: selectedChat === inst._id ? 'white' : 'var(--primary)', fontWeight: 'bold' }}>
                                    {inst.image ? <img src={inst.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} /> : (inst.coachingName?.[0] || inst.name[0])}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: '0.9rem', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{inst.coachingName || inst.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Online</div>
                                </div>
                            </div>
                        ))}
                        {followedInstitutes.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
                                <Navigation size={24} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                                <p style={{ fontSize: '0.8rem' }}>Follow institutes to message them.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Chat Area */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'white' }}>
                    {selectedChat ? (
                        <>
                            <header style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1rem', backgroundColor: 'white' }}>
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'var(--primary)', fontSize: '0.8rem' }}>
                                    {followedInstitutes.find(i => i._id === selectedChat)?.coachingName?.[0] || 'C'}
                                </div>
                                <h4 style={{ fontWeight: 'bold', fontSize: '1rem' }}>{followedInstitutes.find(i => i._id === selectedChat)?.coachingName || 'Chat'}</h4>
                            </header>
                            
                            <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                                {chatMessages.length === 0 && (
                                    <div style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--text-muted)' }}>
                                        <p style={{ fontSize: '0.9rem' }}>No messages yet. Start the conversation!</p>
                                    </div>
                                )}
                                {chatMessages.map((msg, i) => {
                                    const isMe = msg.sender === user?._id || msg.sender === user?.id;
                                    return (
                                        <div key={i} style={{ alignSelf: isMe ? 'flex-end' : 'flex-start', maxWidth: '80%', display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                                            <div style={{
                                                padding: '0.75rem 1.25rem',
                                                borderRadius: isMe ? '1.25rem 1.25rem 0.25rem 1.25rem' : '1.25rem 1.25rem 1.25rem 0.25rem',
                                                backgroundColor: isMe ? 'var(--primary)' : '#f3f4f6',
                                                color: isMe ? 'white' : 'var(--text)',
                                                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                                                fontSize: '0.95rem',
                                                lineHeight: '1.4'
                                            }}>
                                                {msg.content}
                                            </div>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.4rem', padding: '0 0.5rem' }}>
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            <div style={{ padding: '1.25rem 1.5rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                <input
                                    type="text"
                                    className="input-field"
                                    placeholder="Type your message here..."
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                                    style={{ margin: 0, borderRadius: '2rem', paddingLeft: '1.5rem' }}
                                />
                                <button className="btn btn-primary" style={{ borderRadius: '50%', width: '45px', height: '45px', padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} onClick={sendMessage}>
                                    <Navigation size={20} style={{ transform: 'rotate(90deg)', marginLeft: '3px' }} />
                                </button>
                            </div>
                        </>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                            <div style={{ width: '100px', height: '100px', borderRadius: '50%', backgroundColor: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                                <HelpCircle size={48} style={{ opacity: 0.3 }} />
                            </div>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text)', marginBottom: '0.5rem' }}>Your Messages</h3>
                            <p style={{ maxWidth: '300px' }}>Select an institute from the left to view your conversation or start a new one.</p>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    // Dynamic rendering map
    const renderContent = () => {
        switch (activeTab) {
            case 'Home': return renderHome();
            case 'Institutes': return renderInstitutes();
            case 'Activity': return renderActivity();
            case 'Account': return renderAccount();
            case 'Notes': return renderContentList('Study Notes');
            case 'QuestionBank': return renderContentList('Question Bank');
            case 'ModelPapers': return renderContentList('Model Papers');
            case 'Books': return renderContentList('Reference Books');
            case 'PYQ': return renderContentList('Previous Year Questions');
            case 'Messages': return renderMessages();
            default: return renderComingSoon(activeTab);
        }
    };

    return (
        <div className="dashboard-layout">
            {/* Sidebar matching requested colors */}
            <div className={`dashboard-sidebar ${isSidebarOpen ? 'sidebar-open' : ''}`}>
                <div style={{ padding: '2rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <BookOpen size={20} color="#1E3A5F" />
                    </div>
                    <span style={{ fontWeight: '700', fontSize: '1.25rem', letterSpacing: '0.5px' }}>Bodhx LMS</span>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', padding: '1.5rem 0', flex: 1, gap: '0.2rem' }}>
                    {navItems.map((item) => (
                        <div
                            key={item.id}
                            onClick={() => { setActiveTab(item.id); setIsSidebarOpen(false); }}
                            style={{
                                padding: '1rem 1.5rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                                backgroundColor: activeTab === item.id ? '#D4AF37' : 'transparent', // Mustard Yellow for active
                                color: activeTab === item.id ? '#1E3A5F' : 'rgba(255,255,255,0.85)',
                                fontWeight: activeTab === item.id ? '600' : '400',
                                transition: 'all 0.2s ease',
                                borderLeft: activeTab === item.id ? '4px solid #fff' : '4px solid transparent'
                            }}
                            onMouseOver={(e) => {
                                if (activeTab !== item.id) {
                                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                                }
                            }}
                            onMouseOut={(e) => {
                                if (activeTab !== item.id) {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                }
                            }}
                        >
                            {/* {item.icon} Optional: add icon back if desired */}
                            <span style={{ fontSize: '1rem' }}>{item.label}</span>
                        </div>
                    ))}
                </nav>

                <div style={{ padding: '1.5rem' }}>
                    <button
                        onClick={handleLogout}
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            padding: '0.8rem',
                            backgroundColor: 'rgba(255,255,255,0.1)',
                            color: 'white',
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '0.5rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#ef4444'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
                    >
                        <LogOut size={18} />
                        Sign Out
                    </button>
                </div>
            </div>

            <div className={`sidebar-overlay ${isSidebarOpen ? 'sidebar-open' : ''}`} onClick={() => setIsSidebarOpen(false)} />

            {/* Main Content */}
            <div className="dashboard-main">
                <header className="dashboard-header" style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div className="dashboard-header-title-row">
                        <button className="mobile-menu-btn" onClick={() => setIsSidebarOpen(true)}>
                            <Menu size={24} />
                        </button>
                        <div>
                            <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--text)', marginBottom: '0.5rem' }}>
                                {activeTab}
                            </h1>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
                                {activeTab === 'Home' && `Welcome back, ${user?.name || 'Student'}!`}
                                {activeTab === 'Institutes' && 'Browse all integrated coaching partners.'}
                                {activeTab === 'Account' && 'Manage your personal details and preferences.'}
                            </p>
                        </div>
                    </div>
                    {/* Top right profile snippet */}
                    <div className="dashboard-header-right" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.5rem 1rem', backgroundColor: 'white', borderRadius: '2rem', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', cursor: 'pointer' }} onClick={() => setActiveTab('Account')}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                            {profileImage ? (
                                <img src={profileImage} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <UserCircle size={24} color="var(--primary)" />
                            )}
                        </div>
                        <div style={{ paddingRight: '0.5rem' }}>
                            <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{user?.name || 'Student'}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user?.role?.toUpperCase() || 'STUDENT'}</div>
                        </div>
                    </div>
                </header>

                {/* Tab Content Rendering */}
                {renderContent()}

            </div>
        </div>
    );
}
