import { createContext, useContext, useState, type ReactNode } from 'react';

type User = {
    _id?: string;
    id?: string;
    name: string;
    email: string;
    role: 'admin' | 'teacher' | 'student' | 'institute';
    identifier?: string;
    // adding missing fields for institute etc.
    coachingName?: string;
    ownerName?: string;
    phone?: string;
    address?: string;
    description?: string;
    image?: string;
    followingInstitutes?: string[];
    followers?: string[];
} | null;

type AuthContextType = {
    user: User;
    login: (userData: User) => void;
    logout: () => void;
    isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User>(() => {
        const saved = localStorage.getItem('user');
        return saved ? JSON.parse(saved) : null;
    });

    const login = (userData: User) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
