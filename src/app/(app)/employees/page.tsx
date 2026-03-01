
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
import { 
    Dialog, 
    DialogContent, 
    DialogDescription, 
    DialogFooter, 
    DialogHeader, 
    DialogTitle, 
    DialogTrigger 
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Mail, Shield, Briefcase } from "lucide-react";
import { getInitials } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { UserRole, User } from "@/lib/types";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { projects } from "@/lib/data";

export default function EmployeesPage() {
    const { availableUsers, user: currentUser, addEmployee } = useAuth();
    const { toast } = useToast();
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [newEmployee, setNewEmployee] = useState({
        name: '',
        email: '',
        role: 'Developer' as UserRole
    });

    const isManager = currentUser?.role === 'Manager';

    const handleAddEmployee = (e: React.FormEvent) => {
        e.preventDefault();
        
        const id = `user-${Date.now()}`;
        // Pick a random placeholder image
        const randomImage = PlaceHolderImages[Math.floor(Math.random() * PlaceHolderImages.length)].imageUrl;
        
        const newUser: User = {
            id,
            name: newEmployee.name,
            email: newEmployee.email,
            role: newEmployee.role,
            avatarUrl: randomImage
        };

        addEmployee(newUser);
        setIsAddDialogOpen(false);
        setNewEmployee({ name: '', email: '', role: 'Developer' });
        
        toast({
            title: "Person Added",
            description: `${newUser.name} has been added to the company directory.`,
        });
    };

    const getUserProjects = (userId: string) => {
        return projects.filter(p => p.team.some(m => m.id === userId));
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Company Directory</h1>
                    <p className="text-muted-foreground">Manage employees, clients, and their project assignments.</p>
                </div>
                {isManager && (
                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <UserPlus className="w-4 h-4 mr-2" />
                                Add New Person
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={handleAddEmployee}>
                                <DialogHeader>
                                    <DialogTitle>Add New Profile</DialogTitle>
                                    <DialogDescription>
                                        Create a new employee or client profile for the organization.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Full Name</Label>
                                        <Input 
                                            id="name" 
                                            value={newEmployee.name} 
                                            onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                                            placeholder="e.g. John Smith"
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">Email Address</Label>
                                        <Input 
                                            id="email" 
                                            type="email" 
                                            value={newEmployee.email} 
                                            onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
                                            placeholder="e.g. john@company.com"
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="role">Global Role</Label>
                                        <Select 
                                            value={newEmployee.role} 
                                            onValueChange={(v: UserRole) => setNewEmployee({...newEmployee, role: v})}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a role" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Manager">Manager</SelectItem>
                                                <SelectItem value="Scrum Master">Scrum Master</SelectItem>
                                                <SelectItem value="Developer">Developer</SelectItem>
                                                <SelectItem value="Tester">Tester</SelectItem>
                                                <SelectItem value="QA">QA (Quality Assurance)</SelectItem>
                                                <SelectItem value="QC">QC (Quality Control)</SelectItem>
                                                <SelectItem value="Client">Client</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" type="button" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
                                    <Button type="submit">Create Profile</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                )}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Staff & Clients</CardTitle>
                    <CardDescription>A complete list of everyone associated with AgileWise projects.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[250px]">Name</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Projects</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead className="text-right">ID</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {availableUsers.map((emp) => {
                                const userProjects = getUserProjects(emp.id);
                                return (
                                    <TableRow key={emp.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={emp.avatarUrl} data-ai-hint="person portrait" />
                                                    <AvatarFallback>{getInitials(emp.name)}</AvatarFallback>
                                                </Avatar>
                                                <span className="font-medium">{emp.name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={emp.role === 'Client' ? 'secondary' : 'outline'} className="flex w-fit items-center gap-1 text-[10px]">
                                                <Shield className="h-3 w-3" />
                                                {emp.role}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {userProjects.length > 0 ? (
                                                <div className="flex flex-wrap gap-1">
                                                    {userProjects.map(p => (
                                                        <Badge key={p.id} variant="secondary" className="text-[10px] font-normal py-0">
                                                            <Briefcase className="h-2 w-2 mr-1" />
                                                            {p.name}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-xs text-muted-foreground italic">No projects assigned</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Mail className="h-3 w-3" />
                                                {emp.email}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-xs text-muted-foreground">
                                            {emp.id}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
