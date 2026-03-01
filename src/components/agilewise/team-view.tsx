
'use client';

import React, { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import type { User, UserRole } from "@/lib/types";
import { getInitials } from "@/lib/utils";
import { Mail, Trash2, UserPlus, Lock } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Link from 'next/link';

export function TeamView({ team: initialTeam, projectRole }: { team: User[], projectRole: UserRole | null }) {
    const { user: currentUser, connections } = useAuth();
    const { toast } = useToast();
    const [team, setTeam] = useState<User[]>(initialTeam);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState<string>("");
    const [selectedRole, setSelectedRole] = useState<UserRole>("Developer");
    
    const isManagerOrScrumMaster = projectRole === 'Manager' || projectRole === 'Scrum Master';
    const isClient = projectRole === 'Client';

    const handleRemoveUser = (userId: string, memberName: string) => {
        setTeam(prev => prev.filter(m => m.id !== userId));
        toast({
            title: "User Removed",
            description: `${memberName} has been removed from the project.`,
        });
    };

    const handleAddMember = () => {
        const userFromConnections = connections.find(u => u.id === selectedUserId);
        if (userFromConnections) {
            if (team.some(m => m.id === userFromConnections.id)) {
                toast({
                    variant: "destructive",
                    title: "User already in team",
                    description: `${userFromConnections.name} is already a member of this project.`,
                });
                return;
            }

            // Create a project-specific version of the user with the chosen role
            const userWithProjectRole: User = {
                ...userFromConnections,
                role: selectedRole
            };

            setTeam(prev => [...prev, userWithProjectRole]);
            toast({
                title: "Member Added",
                description: `${userWithProjectRole.name} has been added as a ${selectedRole}.`,
            });
            setIsAddDialogOpen(false);
            setSelectedUserId("");
            setSelectedRole("Developer");
        }
    };

    // Filter connections who are not already in the specific project team
    const connectionsAvailableForProject = connections.filter(u => 
        !team.some(m => m.id === u.id)
    );

    const permissionMessage = isClient 
        ? "As a client, you do not need to manage the project team." 
        : "You do not have permission to manage the team.";

    return (
        <div>
            <div className="flex justify-end mb-6">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <span>
                                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                                    <DialogTrigger asChild>
                                        <Button disabled={!isManagerOrScrumMaster}>
                                            {!isManagerOrScrumMaster && <Lock className="w-4 h-4 mr-2" />}
                                            <UserPlus className="w-4 h-4 mr-2" />
                                            Add Member to Team
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Assign Team Member</DialogTitle>
                                            <DialogDescription>
                                                Select a connection and assign their specific role for this project.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-6 py-4">
                                            <div className="grid gap-2">
                                                <Label htmlFor="user-select">Select Connection</Label>
                                                {connections.length > 0 ? (
                                                    <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                                                        <SelectTrigger id="user-select">
                                                            <SelectValue placeholder="Choose a person..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {connectionsAvailableForProject.length > 0 ? (
                                                                connectionsAvailableForProject.map(u => (
                                                                    <SelectItem key={u.id} value={u.id}>
                                                                        {u.name} (Global: {u.role})
                                                                    </SelectItem>
                                                                ))
                                                            ) : (
                                                                <div className="p-2 text-sm text-muted-foreground text-center">
                                                                    Everyone in your network is already in this project
                                                                </div>
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                ) : (
                                                    <div className="p-4 border rounded-lg bg-muted/20 text-center">
                                                        <p className="text-sm text-muted-foreground mb-3">Your network is empty.</p>
                                                        <Link href="/people">
                                                            <Button variant="outline" size="sm">Find People</Button>
                                                        </Link>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="role-select">Project Role</Label>
                                                <Select 
                                                    value={selectedRole} 
                                                    onValueChange={(v: UserRole) => setSelectedRole(v)}
                                                    disabled={!selectedUserId}
                                                >
                                                    <SelectTrigger id="role-select">
                                                        <SelectValue placeholder="Assign a role..." />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Developer">Developer</SelectItem>
                                                        <SelectItem value="Tester">Tester</SelectItem>
                                                        <SelectItem value="QA">QA (Quality Assurance)</SelectItem>
                                                        <SelectItem value="QC">QC (Quality Control)</SelectItem>
                                                        <SelectItem value="Scrum Master">Scrum Master</SelectItem>
                                                        <SelectItem value="Client">Client</SelectItem>
                                                        <SelectItem value="Manager">Manager</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
                                            <Button onClick={handleAddMember} disabled={!selectedUserId}>Add to Project</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </span>
                        </TooltipTrigger>
                        {!isManagerOrScrumMaster && (
                            <TooltipContent side="left">
                                <p>{permissionMessage}</p>
                            </TooltipContent>
                        )}
                    </Tooltip>
                </TooltipProvider>
            </div>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {team.map((member) => (
                    <Card key={member.id} className="overflow-hidden border-2 hover:border-primary/20 transition-colors">
                        <CardContent className="p-6 flex flex-col items-center text-center">
                            <Avatar className="w-24 h-24 mb-4 border-4 border-background shadow-lg">
                                <AvatarImage src={member.avatarUrl} alt={member.name} data-ai-hint="person portrait" />
                                <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                            </Avatar>
                            <h3 className="text-lg font-bold">{member.name}</h3>
                            <Badge variant="outline" className="mt-1 font-medium uppercase tracking-tight text-[10px]">
                                {member.role}
                            </Badge>
                            <div className="flex items-center gap-2 mt-5 w-full">
                                <Button variant="secondary" size="sm" asChild className="rounded-full flex-grow">
                                    <a href={`mailto:${member.email}`}>
                                        <Mail className="w-3.5 h-3.5 mr-2" />
                                        Message
                                    </a>
                                </Button>
                                {isManagerOrScrumMaster && currentUser?.id !== member.id && (
                                     <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0">
                                                <Trash2 className="w-4 h-4" />
                                                <span className="sr-only">Remove</span>
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Remove from Team?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This will remove {member.name} from the project team. They will remain in your personal connections.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleRemoveUser(member.id, member.name)} className="bg-destructive hover:bg-destructive/90 text-white">Remove Member</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                     </AlertDialog>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
