
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { users, chatMessages as allChatMessages } from '@/lib/data';
import type { ChatMessage, User } from '@/lib/types';
import { getInitials } from '@/lib/utils';
import { Send } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { formatDistanceToNow } from 'date-fns';

interface ProjectChatProps {
  projectId: string;
}

export function ProjectChat({ projectId }: ProjectChatProps) {
  const { user: currentUser } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>(allChatMessages[projectId] || []);
  const [newMessage, setNewMessage] = useState('');
  const scrollViewportRef = useRef<HTMLDivElement>(null);

  const getUserById = (userId: string): User | undefined => {
    return users.find(u => u.id === userId);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !currentUser) return;

    const message: ChatMessage = {
      id: `msg-${Date.now()}`,
      userId: currentUser.id,
      message: newMessage,
      timestamp: new Date().toISOString(),
    };

    setMessages(prevMessages => [...prevMessages, message]);
    setNewMessage('');
  };

  useEffect(() => {
    allChatMessages[projectId] = messages;
  }, [messages, projectId]);

  useEffect(() => {
    const viewport = scrollViewportRef.current;
    if (viewport) {
      setTimeout(() => {
        viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
      }, 100);
    }
  }, [messages]);


  return (
    <div className="flex flex-col h-[calc(100vh-250px)] bg-card">
      <ScrollArea className="flex-grow p-4 pr-6" viewportRef={scrollViewportRef}>
        <div className="space-y-6">
          {messages.map((msg) => {
            const sender = getUserById(msg.userId);
            return (
              <div key={msg.id} className="flex items-start gap-4">
                <Avatar className="h-10 w-10 border">
                  {sender && <AvatarImage src={sender.avatarUrl} alt={sender.name} data-ai-hint="person portrait" />}
                  <AvatarFallback>{sender ? getInitials(sender.name) : '?'}</AvatarFallback>
                </Avatar>
                <div className="flex-grow">
                  <div className="flex items-baseline gap-2">
                    <p className="font-semibold">{sender?.name}</p>
                    <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(msg.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                  <p className="text-sm text-foreground/90">{msg.message}</p>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
      <div className="border-t p-4 bg-background/80">
        <form onSubmit={handleSendMessage} className="flex items-center gap-4">
          <Avatar className="h-9 w-9">
            {currentUser && <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />}
            <AvatarFallback>{currentUser ? getInitials(currentUser.name) : ''}</AvatarFallback>
          </Avatar>
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            autoComplete="off"
          />
          <Button type="submit" size="icon" disabled={!newMessage.trim()}>
            <Send className="h-4 w-4" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
