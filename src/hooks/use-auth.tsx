
"use client";

import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import type { User, UserRole, ConnectionRequest } from '@/lib/types';
import { users as initialUsers } from '@/lib/data';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  availableUsers: User[];
  connections: User[];
  pendingRequests: ConnectionRequest[];
  sendRequest: (receiverId: string) => void;
  acceptRequest: (requestId: string) => void;
  rejectRequest: (requestId: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [allUsers, setAllUsers] = useState<User[]>(initialUsers);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Mock connection states for prototyping
  const [connections, setConnections] = useState<User[]>([]);
  const [pendingRequests, setPendingRequests] = useState<ConnectionRequest[]>([
    {
      id: 'req-mock-1',
      senderId: 'user-2',
      senderName: 'Alisha Sharma',
      senderEmail: 'scrummaster@agilewise.com',
      senderAvatar: 'https://images.unsplash.com/photo-1609505848912-b7c3b8b4beda?q=80&w=1080',
      receiverId: 'current-user',
      status: 'pending',
      timestamp: new Date().toISOString()
    }
  ]);

  useEffect(() => {
    const savedUser = localStorage.getItem('agilewise_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        // Load initial mock connections for the default user
        if (parsed.id === 'user-1') {
          setConnections(initialUsers.filter(u => u.id !== 'user-1' && u.id !== 'user-5' && u.id !== 'user-2'));
        }
      } catch (e) {
        localStorage.removeItem('agilewise_user');
      }
    }
    setIsLoading(false);
  }, []);

  const handleSetUser = (u: User | null) => {
    setUser(u);
    if (u) {
      localStorage.setItem('agilewise_user', JSON.stringify(u));
    } else {
      localStorage.removeItem('agilewise_user');
      setConnections([]);
      setPendingRequests([]);
    }
  };

  const sendRequest = (receiverId: string) => {
    // Simulated request
    console.log(`Sending request to ${receiverId}`);
  };

  const acceptRequest = (requestId: string) => {
    const request = pendingRequests.find(r => r.id === requestId);
    if (request) {
      const newFriend = allUsers.find(u => u.id === request.senderId);
      if (newFriend) {
        setConnections(prev => [...prev, newFriend]);
      }
      setPendingRequests(prev => prev.filter(r => r.id !== requestId));
    }
  };

  const rejectRequest = (requestId: string) => {
    setPendingRequests(prev => prev.filter(r => r.id !== requestId));
  };

  const logout = () => {
    handleSetUser(null);
  };

  const value = useMemo(() => ({ 
    user, 
    isLoading,
    setUser: handleSetUser, 
    availableUsers: allUsers,
    connections,
    pendingRequests,
    sendRequest,
    acceptRequest,
    rejectRequest,
    logout
  }), [user, isLoading, allUsers, connections, pendingRequests]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
