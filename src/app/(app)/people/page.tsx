
"use client";

import React, { useState } from 'react';
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, UserPlus, Check, X, Mail, Shield, Briefcase, Users, Clock } from "lucide-react";
import { getInitials } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@/lib/types";
import { projects } from "@/lib/data";

export default function PeoplePage() {
    const { 
        connections, 
        pendingRequests, 
        availableUsers, 
        user: currentUser,
        sendRequest,
        acceptRequest,
        rejectRequest
    } = useAuth();
    
    const { toast } = useToast();
    const [searchEmail, setSearchEmail] = useState('');
    const [foundUser, setFoundUser] = useState<User | null>(null);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const user = availableUsers.find(u => u.email.toLowerCase() === searchEmail.toLowerCase());
        if (user) {
            if (user.id === currentUser?.id) {
                toast({ variant: "destructive", title: "Wait a minute...", description: "That's you!" });
                setFoundUser(null);
            } else {
                setFoundUser(user);
            }
        } else {
            toast({ variant: "destructive", title: "User not found", description: "No one with that email is registered." });
            setFoundUser(null);
        }
    };

    const handleSendRequest = (targetUser: User) => {
        sendRequest(targetUser.id);
        toast({
            title: "Request Sent",
            description: `You've sent a connection request to ${targetUser.name}.`,
        });
        setFoundUser(null);
        setSearchEmail('');
    };

    const getUserProjects = (userId: string) => {
        return projects.filter(p => p.team.some(m => m.id === userId));
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">People</h1>
                <p className="text-muted-foreground">Search for coworkers, manage requests, and see your network.</p>
            </div>

            <Tabs defaultValue="connections" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="connections" className="flex gap-2">
                        <Users className="h-4 w-4" />
                        My Connections
                    </TabsTrigger>
                    <TabsTrigger value="requests" className="flex gap-2 relative">
                        <Clock className="h-4 w-4" />
                        Requests
                        {pendingRequests.length > 0 && (
                            <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                                {pendingRequests.length}
                            </span>
                        )}
                    </TabsTrigger>
                    <TabsTrigger value="find" className="flex gap-2">
                        <Search className="h-4 w-4" />
                        Find People
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="connections">
                    <Card>
                        <CardHeader>
                            <CardTitle>Directory</CardTitle>
                            <CardDescription>People you are currently connected with in AgileWise.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[250px]">Name</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Projects</TableHead>
                                        <TableHead>Contact</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {connections.length > 0 ? (
                                        connections.map((emp) => {
                                            const userProjects = getUserProjects(emp.id);
                                            return (
                                                <TableRow key={emp.id}>
                                                    <TableCell>
                                                        <div className="flex items-center gap-3">
                                                            <Avatar className="h-8 w-8">
                                                                <AvatarImage src={emp.avatarUrl} alt={emp.name} data-ai-hint="person portrait" />
                                                                <AvatarFallback>{getInitials(emp.name)}</AvatarFallback>
                                                            </Avatar>
                                                            <span className="font-medium">{emp.name}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant={emp.role === 'Client' ? 'secondary' : 'outline'} className="flex w-fit items-center gap-1">
                                                            <Shield className="h-3 w-3" />
                                                            {emp.role}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-wrap gap-1">
                                                            {userProjects.map(p => (
                                                                <Badge key={p.id} variant="secondary" className="text-[10px] font-normal py-0">
                                                                    <Briefcase className="h-2 w-2 mr-1" />
                                                                    {p.name}
                                                                </Badge>
                                                            ))}
                                                            {userProjects.length === 0 && (
                                                                <span className="text-xs text-muted-foreground italic">No projects assigned</span>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                            <Mail className="h-3 w-3" />
                                                            {emp.email}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                                No connections yet. Try finding people by email!
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="requests">
                    <Card>
                        <CardHeader>
                            <CardTitle>Incoming Requests</CardTitle>
                            <CardDescription>People who want to connect with you.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {pendingRequests.length > 0 ? (
                                    pendingRequests.map((req) => (
                                        <div key={req.id} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="flex items-center gap-4">
                                                <Avatar>
                                                    <AvatarImage src={req.senderAvatar} alt={req.senderName} />
                                                    <AvatarFallback>{getInitials(req.senderName)}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-medium">{req.senderName}</p>
                                                    <p className="text-sm text-muted-foreground">{req.senderEmail}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button size="sm" onClick={() => acceptRequest(req.id)}>
                                                    <Check className="h-4 w-4 mr-2" />
                                                    Accept
                                                </Button>
                                                <Button size="sm" variant="outline" onClick={() => rejectRequest(req.id)}>
                                                    <X className="h-4 w-4 mr-2" />
                                                    Reject
                                                </Button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-12 bg-muted/20 rounded-lg border-2 border-dashed">
                                        <Clock className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                                        <p className="text-muted-foreground">No pending requests at the moment.</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="find">
                    <Card>
                        <CardHeader>
                            <CardTitle>Search for Coworkers</CardTitle>
                            <CardDescription>Find and connect with others using their email address.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <form onSubmit={handleSearch} className="flex gap-2">
                                <div className="flex-grow">
                                    <Input 
                                        placeholder="Enter email address (e.g. ben@agilewise.com)" 
                                        value={searchEmail}
                                        onChange={(e) => setSearchEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                <Button type="submit">
                                    <Search className="h-4 w-4 mr-2" />
                                    Search
                                </Button>
                            </form>

                            {foundUser && (
                                <div className="p-6 border rounded-xl bg-muted/10 animate-in fade-in slide-in-from-top-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <Avatar className="h-16 w-16">
                                                <AvatarImage src={foundUser.avatarUrl} alt={foundUser.name} />
                                                <AvatarFallback>{getInitials(foundUser.name)}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <h3 className="text-xl font-bold">{foundUser.name}</h3>
                                                <p className="text-muted-foreground">{foundUser.email}</p>
                                                <Badge variant="outline" className="mt-1">{foundUser.role}</Badge>
                                            </div>
                                        </div>
                                        {connections.some(c => c.id === foundUser.id) ? (
                                            <Badge variant="secondary" className="px-4 py-1">Already Connected</Badge>
                                        ) : (
                                            <Button onClick={() => handleSendRequest(foundUser)}>
                                                <UserPlus className="h-4 w-4 mr-2" />
                                                Send Connection Request
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
