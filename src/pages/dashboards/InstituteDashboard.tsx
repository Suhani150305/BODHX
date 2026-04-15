import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
    BookOpen, LogOut, Navigation, UserCircle, UploadCloud, Layers, Trash2, FileText, Menu, Users
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// Interfaces for our data
interface Document {
    _id: string;
    title: string;
    type: string;
    fileData: string;
    createdAt: string;
}

export default function InstituteDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Active tab state matching the requested functional list
    const [activeTab, setActiveTab] = useState('Dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Data state for Documents
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loadingDocs, setLoadingDocs] = useState(false);

    // File upload specific states
    const [uploading, setUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [docTitle, setDocTitle] = useState('');

    // View Document State
    const [viewingDoc, setViewingDoc] = useState<Document | null>(null);

    // Stats State
    const [stats, setStats] = useState({ followers: 0, students: 0, teachers: 0 });
    
    // Interactions/Leads State
    const [interactions, setInteractions] = useState<any[]>([]);
    const [loadingInteractions, setLoadingInteractions] = useState(false);

    // Followers State
    const [followersList, setFollowersList] = useState<any[]>([]);
    const [loadingFollowers, setLoadingFollowers] = useState(false);

    // Chat State
    const [selectedChat, setSelectedChat] = useState<string | null>(null);
    const [chatMessages, setChatMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');

    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5005/api';

    useEffect(() => {
        if (activeTab === 'Dashboard') {
            fetchStats();
        } else if (activeTab === 'Leads') {
            fetchInteractions();
        } else if (activeTab === 'Followers' || activeTab === 'Messages') {
            fetchFollowers();
        } else if (activeTab.includes('Upload')) {
            fetchDocuments(activeTab);
        }
    }, [activeTab]);

    useEffect(() => {
        if (selectedChat) {
            fetchChatMessages(selectedChat);
            const interval = setInterval(() => fetchChatMessages(selectedChat), 5000);
            return () => clearInterval(interval);
        }
    }, [selectedChat]);

    const fetchStats = async () => {
        try {
            const res = await axios.get(`${apiBase}/institute/stats/${user?.email}`);
            setStats(res.data);
        } catch (error) {
            console.error("Error fetching stats", error);
        }
    };

    const fetchInteractions = async () => {
        try {
            setLoadingInteractions(true);
            const res = await axios.get(`${apiBase}/institute/interactions/${user?.email}`);
            setInteractions(res.data);
        } catch (error) {
            console.error("Error fetching interactions", error);
        } finally {
            setLoadingInteractions(false);
        }
    };

    const fetchFollowers = async () => {
        try {
            setLoadingFollowers(true);
            const res = await axios.get(`${apiBase}/institute/followers/${user?.email}`);
            setFollowersList(res.data);
        } catch (error) {
            console.error("Error fetching followers list", error);
        } finally {
            setLoadingFollowers(false);
        }
    };

    const fetchDocuments = async (type: string) => {
        const userId = user?._id || user?.id;
        if (!userId) return;
        try {
            setLoadingDocs(true);
            const res = await axios.get<Document[]>(`${apiBase}/documents/${userId}/${type}`);
            setDocuments(res.data);
        } catch (error) {
            console.error("Error fetching documents", error);
        } finally {
            setLoadingDocs(false);
        }
    };

    const fetchChatMessages = async (studentId: string) => {
        try {
            const res = await axios.get(`${apiBase}/student/messages/history/${user?._id || user?.id}/${studentId}`);
            setChatMessages(res.data);
        } catch (error) {
            console.error("Error fetching chat messages", error);
        }
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || !selectedChat) return;
        try {
            await axios.post(`${apiBase}/student/messages/send`, {
                senderId: user?._id || user?.id,
                receiverId: selectedChat,
                content: newMessage,
                senderType: 'institute'
            });
            setNewMessage('');
            fetchChatMessages(selectedChat);
        } catch (error) {
            console.error("Error sending message", error);
        }
    };

    const handleFileUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        const userId = user?._id || user?.id;
        if (!selectedFile || !docTitle || !userId) return;

        // Add a basic file size check (e.g., max 15MB for base64 limits)
        const MAX_FILE_SIZE = 15 * 1024 * 1024;
        if (selectedFile.size > MAX_FILE_SIZE) {
            alert('File is too large. Please select a file under 15MB.');
            return;
        }

        setUploading(true);
        console.log("Starting file read...");

        const reader = new FileReader();

        reader.onerror = () => {
            console.error("FileReader error");
            alert("Failed to read the file. It may be too large or corrupted.");
            setUploading(false);
        };

        reader.onloadend = async () => {
            console.log("File read successfully, sending request...");
            const base64Data = reader.result as string;

            try {
                const res = await axios.post(`${apiBase}/documents`, {
                    title: docTitle,
                    type: activeTab,
                    fileData: base64Data,
                    uploadedBy: userId
                });
                console.log("Request successful:", res.status);
                if (res.status === 201) {
                    setDocuments(prev => [res.data.document, ...prev]);
                    setSelectedFile(null);
                    setDocTitle('');
                    alert("Document successfully uploaded!");
                }
            } catch (error: any) {
                console.error("Error uploading document:", error);
                const serverMsg = error.response?.data?.error || error.response?.data?.message || "Failed to upload document.";
                alert(`Upload failed: ${serverMsg}`);
            } finally {
                setUploading(false);
            }
        };

        try {
            reader.readAsDataURL(selectedFile);
        } catch (error) {
            console.error("Crash during readAsDataURL:", error);
            alert("Your browser could not process this file.");
            setUploading(false);
        }
    };

    const handleDeleteDocument = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to delete this file?")) return;
        try {
            await axios.delete(`${apiBase}/documents/${id}`);
            setDocuments(prev => prev.filter(doc => doc._id !== id));
        } catch (error) {
            console.error("Error deleting document:", error);
            alert("Failed to delete document");
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Sidebar Items mapped precisely from requirements
    const navItems = [
        { id: 'Dashboard', label: 'Dashboard', icon: <BookOpen size={18} /> },
        { id: 'Leads', label: 'Inquiries & Enrollments', icon: <Users size={18} /> },
        { id: 'Followers', label: 'Students Following', icon: <Navigation size={18} /> },
        { id: 'Upload Question Bank', label: 'Upload Question Bank', icon: <UploadCloud size={18} /> },
        { id: 'Upload Model Papers', label: 'Upload Model Papers', icon: <UploadCloud size={18} /> },
        { id: 'Upload Notes', label: 'Upload Notes', icon: <UploadCloud size={18} /> },
        { id: 'Profile', label: 'Profile', icon: <UserCircle size={18} /> },
    ];

    const renderDashboard = () => (
        <div className="fade-in">
            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '1rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '0.75rem' }}>
                        <Navigation color="#6366f1" />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Followers</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text)' }}>{stats.followers}</div>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '1rem', backgroundColor: 'rgba(236, 72, 153, 0.1)', borderRadius: '0.75rem' }}>
                        <UserCircle color="#ec4899" />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Enrolled Students</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text)' }}>{stats.students}</div>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '1rem', backgroundColor: 'rgba(52, 211, 153, 0.1)', borderRadius: '0.75rem' }}>
                        <UserCircle color="#10b981" />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Active Teachers</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text)' }}>{stats.teachers}</div>
                    </div>
                </div>
            </div>

            {/* Recent Activity placeholder mapping to styling */}
            <div className="card">
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1.5rem' }}>Recent Platform Activity</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', borderLeft: '3px solid #6366f1', paddingLeft: '1rem', paddingBottom: '0.5rem' }}>
                        <div>
                            <div style={{ fontWeight: '600' }}>New Student Joined</div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Rahul Kumar registered matching your invite.</div>
                        </div>
                        <div style={{ marginLeft: 'auto', fontSize: '0.875rem', color: 'var(--text-muted)' }}>2 hours ago</div>
                    </div>
                    <div style={{ display: 'flex', borderLeft: '3px solid #10b981', paddingLeft: '1rem', paddingBottom: '0.5rem' }}>
                        <div>
                            <div style={{ fontWeight: '600' }}>Notes Uploaded</div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Physics Chapter 4 uploaded successfully.</div>
                        </div>
                        <div style={{ marginLeft: 'auto', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Yesterday</div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderProfile = () => (
        <div className="card fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '2rem', textAlign: 'center' }}>Institute Profile</h2>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{
                    width: '140px', height: '140px', borderRadius: '50%',
                    backgroundColor: 'var(--primary-light)', border: '4px solid var(--primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
                    marginBottom: '1rem'
                }}>
                    {user?.image ? (
                        <img src={user.image} alt="Institute Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                        <Navigation size={64} color="var(--primary)" />
                    )}
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>{user?.coachingName || user?.name || 'Institute Name'}</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div>
                    <label className="label">Owner Name</label>
                    <input type="text" className="input-field" value={user?.ownerName || 'Not specified'} readOnly />
                </div>
                <div>
                    <label className="label">Contact Email</label>
                    <input type="email" className="input-field" value={user?.identifier || 'N/A'} readOnly />
                </div>
                <div>
                    <label className="label">Phone Number</label>
                    <input type="text" className="input-field" value={user?.phone || 'Not specified'} readOnly />
                </div>
                <div>
                    <label className="label">Full Address</label>
                    <input type="text" className="input-field" value={user?.address || 'Not specified'} readOnly />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                    <label className="label">Institute Description</label>
                    <textarea
                        className="input-field"
                        value={user?.description || 'No description provided during registration.'}
                        readOnly
                        style={{ minHeight: '100px', resize: 'none' }}
                    />
                </div>
            </div>
        </div>
    );

    const renderUploadTab = (title: string) => (
        <div className="fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>{title}</h2>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem' }}>Upload New File</h3>
                <form onSubmit={handleFileUpload} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                        <label className="label">Document Title</label>
                        <input
                            type="text"
                            className="input-field"
                            placeholder="e.g. Physics Chapter 4 Setup Notes"
                            value={docTitle}
                            onChange={(e) => setDocTitle(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="label">Select File (PDF, Image, etc)</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <input
                                type="file"
                                id="fileUpload"
                                style={{ display: 'none' }}
                                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                required
                            />
                            <label htmlFor="fileUpload" className="btn btn-outline" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                                <UploadCloud size={18} /> Choose File
                            </label>
                            {selectedFile && <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{selectedFile.name}</span>}
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={uploading}>
                        {uploading ? 'Uploading...' : 'Publish'}
                    </button>
                </form>
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>Previously Uploaded {title.replace('Upload ', '')}</h3>

            {loadingDocs ? (
                <p>Loading documents...</p>
            ) : documents.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', border: '2px dashed var(--border)', borderRadius: '0.5rem', color: 'var(--text-muted)' }}>
                    <Layers size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                    <p>No documents found. Start uploading to see them here.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                    {documents.map((doc) => (
                        <div key={doc._id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', overflow: 'hidden' }}>
                                <div style={{ padding: '0.75rem', backgroundColor: 'var(--primary-light)', borderRadius: '0.5rem', color: 'var(--primary)' }}>
                                    <FileText size={20} />
                                </div>
                                <div style={{ overflow: 'hidden' }}>
                                    <h4 style={{ fontWeight: 600, fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={doc.title}>
                                        {doc.title}
                                    </h4>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        Uploaded {new Date(doc.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button className="btn btn-outline" style={{ padding: '0.5rem', fontSize: '0.875rem' }} onClick={() => setViewingDoc(doc)}>
                                    View
                                </button>
                                <button
                                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.5rem', borderRadius: '0.25rem', transition: 'background 0.2s' }}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    onClick={(e) => handleDeleteDocument(doc._id, e)}
                                    title="Delete File"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    const handleReply = async (interactionId: string) => {
        const reply = window.prompt("Enter your reply to the student:");
        if (!reply) return;
        try {
            await axios.post(`${apiBase}/institute/reply/${interactionId}`, { reply });
            alert("Reply sent successfully!");
            fetchInteractions();
        } catch (error) {
            console.error("Error replying", error);
            alert("Failed to send reply.");
        }
    };

    const handleApprove = async (interactionId: string) => {
        if (!window.confirm("Are you sure you want to approve this enrollment?")) return;
        try {
            await axios.post(`${apiBase}/institute/approve/${interactionId}`);
            alert("Enrollment approved successfully!");
            fetchInteractions();
        } catch (error) {
            console.error("Error approving enrollment", error);
            alert("Failed to approve enrollment.");
        }
    };

    const renderLeads = () => (
        <div className="fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Inquiries & Enrollments</h2>
            {loadingInteractions ? (
                <p>Loading leads...</p>
            ) : interactions.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <p style={{ color: 'var(--text-secondary)' }}>No inquiries or enrollments yet.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {interactions.map((item) => (
                        <div key={item._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                            <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                                {item.student?.image ? <img src={item.student.image} alt={item.student.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <UserCircle size={24} color="var(--primary)" />}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <h4 style={{ fontWeight: 'bold' }}>{item.student?.name}</h4>
                                    <span style={{ 
                                        fontSize: '0.75rem', 
                                        padding: '0.2rem 0.6rem', 
                                        borderRadius: '1rem', 
                                        backgroundColor: item.type === 'enrollment' ? '#dcfce7' : '#f0f9ff',
                                        color: item.type === 'enrollment' ? '#166534' : '#075985'
                                    }}>
                                        {item.type.toUpperCase()}
                                    </span>
                                </div>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{item.student?.email}</p>
                                {item.message && <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--text)' }}>"{item.message}"</p>}
                                {item.reply && (
                                    <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: 'var(--bg)', borderRadius: '0.5rem', borderLeft: '4px solid var(--primary)' }}>
                                        <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '0.25rem' }}>YOUR REPLY:</p>
                                        <p style={{ fontSize: '0.9rem' }}>{item.reply}</p>
                                    </div>
                                )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                    {new Date(item.createdAt).toLocaleDateString()}
                                </div>
                                {item.status === 'approved' ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#166534', fontWeight: 'bold', fontSize: '0.85rem' }}>
                                        <Layers size={16} /> Approved
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {!item.reply && (
                                            <button className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleReply(item._id)}>
                                                Reply
                                            </button>
                                        )}
                                        {item.type === 'enrollment' && (
                                            <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleApprove(item._id)}>
                                                Approve
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    const renderMessages = () => (
        <div className="card fade-in" style={{ height: '70vh', padding: '0', display: 'flex', overflow: 'hidden' }}>
            {/* Sidebar */}
            <div style={{ width: '280px', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', backgroundColor: '#f9fafb' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', fontWeight: 'bold' }}>All Students</div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {followersList.map(student => (
                        <div 
                            key={student._id} 
                            onClick={() => setSelectedChat(student._id)}
                            style={{
                                padding: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem',
                                backgroundColor: selectedChat === student._id ? 'white' : 'transparent',
                                borderBottom: '1px solid var(--border)', borderLeft: selectedChat === student._id ? '4px solid var(--primary)' : '4px solid transparent'
                            }}
                        >
                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {student.image ? <img src={student.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} /> : (student.name?.[0] || 'S')}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: '0.9rem', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{student.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{student.email}</div>
                            </div>
                        </div>
                    ))}
                    {followersList.length === 0 && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No students follow you yet.</p>}
                </div>
            </div>

            {/* Chat Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'white' }}>
                {selectedChat ? (
                    <>
                        <header style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <h4 style={{ fontWeight: 'bold' }}>Chat with {followersList.find(s => s._id === selectedChat)?.name}</h4>
                        </header>
                        <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {chatMessages.map((msg, i) => {
                                const isMe = msg.senderType === 'institute';
                                return (
                                    <div key={i} style={{ alignSelf: isMe ? 'flex-end' : 'flex-start', maxWidth: '70%', backgroundColor: isMe ? 'var(--primary)' : '#f3f4f6', color: isMe ? 'white' : 'var(--text)', padding: '0.75rem 1rem', borderRadius: '1rem' }}>
                                        <div style={{ fontSize: '0.95rem' }}>{msg.content}</div>
                                        <div style={{ fontSize: '0.65rem', opacity: 0.7, marginTop: '0.25rem', textAlign: 'right' }}>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                    </div>
                                );
                            })}
                        </div>
                        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.75rem' }}>
                            <input 
                                className="input-field" 
                                placeholder="Type a message..." 
                                style={{ margin: 0 }} 
                                value={newMessage} 
                                onChange={(e) => setNewMessage(e.target.value)} 
                                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                            />
                            <button className="btn btn-primary" onClick={sendMessage}>Send</button>
                        </div>
                    </>
                ) : (
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                        Select a student to start chatting.
                    </div>
                )}
            </div>
        </div>
    );

    const renderFollowers = () => (
        <div className="fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Your Followers</h2>
            {loadingFollowers ? (
                <p>Loading followers...</p>
            ) : followersList.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <p style={{ color: 'var(--text-secondary)' }}>No students are following you yet.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                    {followersList.map((student) => (
                        <div key={student._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                                {student.image ? <img src={student.image} alt={student.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <UserCircle size={28} color="var(--primary)" />}
                            </div>
                            <div>
                                <h4 style={{ fontWeight: '600' }}>{student.name}</h4>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{student.email}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    // Dynamic rendering map
    const renderContent = () => {
        switch (activeTab) {
            case 'Dashboard': return renderDashboard();
            case 'Profile': return renderProfile();
            case 'Leads': return renderLeads();
            case 'Followers': return renderFollowers();
            case 'Messages': return renderMessages();
            case 'Upload Question Bank':
            case 'Upload Model Papers':
            case 'Upload Notes':
                return renderUploadTab(activeTab);
            default: return renderDashboard();
        }
    };

    return (
        <div className="dashboard-layout">
            {/* Sidebar identical to StudentDashboard theming */}
            <div className={`dashboard-sidebar ${isSidebarOpen ? 'sidebar-open' : ''}`}>
                <div style={{ padding: '2rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Navigation size={20} color="#1E3A5F" />
                    </div>
                    <span style={{ fontWeight: '700', fontSize: '1.25rem', letterSpacing: '0.5px' }}>Bodhx Admin</span>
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
                                {activeTab === 'Dashboard' && `Welcome to your management tools, ${user?.coachingName || user?.name || 'Institute'}!`}
                                {activeTab.includes('Upload') && 'Prepare teaching material for your enrolled students.'}
                                {activeTab === 'Profile' && 'Review the data you supplied when joining the platform.'}
                            </p>
                        </div>
                    </div>
                    {/* Top right profile snippet */}
                    <div className="dashboard-header-right" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.5rem 1rem', backgroundColor: 'white', borderRadius: '2rem', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', cursor: 'pointer' }} onClick={() => setActiveTab('Profile')}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                            {user?.image ? (
                                <img src={user.image} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <Navigation size={20} color="var(--primary)" />
                            )}
                        </div>
                        <div style={{ paddingRight: '0.5rem' }}>
                            <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{user?.coachingName || user?.name || 'Institute'}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user?.role?.toUpperCase() || 'INSTITUTE'}</div>
                        </div>
                    </div>
                </header>

                {/* Tab Content Rendering */}
                {renderContent()}

                {/* Document Viewer Modal */}
                {viewingDoc && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 9999,
                        display: 'flex', flexDirection: 'column', padding: '2rem'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', color: 'white' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{viewingDoc.title}</h2>
                            <button 
                                style={{ background: '#ef4444', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 'bold' }}
                                onClick={() => setViewingDoc(null)}
                            >
                                Close Viewer
                            </button>
                        </div>
                        <div style={{ flex: 1, backgroundColor: 'white', borderRadius: '0.5rem', overflow: 'hidden' }}>
                            {viewingDoc.fileData ? (
                                <iframe 
                                    src={viewingDoc.fileData} 
                                    title={viewingDoc.title}
                                    style={{ width: '100%', height: '100%', border: 'none' }} 
                                />
                            ) : (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                                    <p>No preview available.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
