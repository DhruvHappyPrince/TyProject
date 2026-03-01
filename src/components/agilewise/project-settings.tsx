
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import type { Project, UserRole } from '@/lib/types';
import { projects } from '@/lib/data';
import { Calendar, AlertCircle, Trash2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { format, parseISO, isAfter, addDays } from 'date-fns';
import { useRouter } from 'next/navigation';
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

interface ProjectSettingsProps {
  project: Project;
  projectRole: UserRole | null;
}

export function ProjectSettings({ project: initialProject, projectRole }: ProjectSettingsProps) {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [project, setProject] = useState(initialProject);
  const [today, setToday] = useState('');
  const [minEndDate, setMinEndDate] = useState('');
  
  // Manager is project creator, Scrum master and Client can also manage details (per user requirement)
  const isManager = projectRole === 'Manager';
  const isScrumMaster = projectRole === 'Scrum Master';
  const isClient = projectRole === 'Client';
  const canManage = isManager || isScrumMaster || isClient;
  const isOwner = currentUser?.id === initialProject.ownerId;

  useEffect(() => {
    const now = new Date();
    setToday(format(now, 'yyyy-MM-dd'));
  }, []);

  useEffect(() => {
    if (project.startDate) {
      try {
        const startDateObj = parseISO(project.startDate);
        const dayAfterStart = addDays(startDateObj, 1);
        const minEndStr = format(dayAfterStart, 'yyyy-MM-dd');
        
        const tomorrow = addDays(new Date(), 1);
        const tomorrowStr = format(tomorrow, 'yyyy-MM-dd');
        const absoluteMinEnd = minEndStr > tomorrowStr ? minEndStr : tomorrowStr;
        
        setMinEndDate(absoluteMinEnd);

        if (project.endDate && project.endDate < absoluteMinEnd) {
          setProject(prev => ({ ...prev, endDate: absoluteMinEnd }));
        }
      } catch (e) {}
    }
  }, [project.startDate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'keyFeatures') {
        setProject(prev => ({...prev, keyFeatures: value.split(',').map(s => s.trim())}));
    } else {
        setProject(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSaveChanges = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (isAfter(parseISO(project.startDate), parseISO(project.endDate))) {
        toast({
            variant: "destructive",
            title: "Invalid Dates",
            description: "Start date must be before the end date."
        });
        return;
    }

    const projectIndex = projects.findIndex(p => p.id === project.id);
    if (projectIndex !== -1) {
      projects[projectIndex] = project;
    }

    toast({
      title: 'Project Updated',
      description: `The settings for "${project.name}" have been saved.`,
    });
  };

  const handleDeleteProject = () => {
    const index = projects.findIndex(p => p.id === project.id);
    if (index !== -1) {
      projects.splice(index, 1);
      toast({
        title: 'Project Deleted',
        description: `"${project.name}" has been permanently removed.`,
      });
      router.push('/dashboard');
    }
  };

  const isNearingDeadline = () => {
      const deadline = parseISO(project.endDate);
      const todayDate = new Date();
      const diffTime = Math.abs(deadline.getTime() - todayDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 7 && isAfter(deadline, todayDate);
  };

  return (
    <div className="space-y-6">
        <h2 className="text-2xl font-semibold mb-4">Project Settings</h2>
        
        {isNearingDeadline() && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Deadline Approaching</AlertTitle>
                <AlertDescription>
                    The project deadline is less than a week away. Consider extending the timeline if tasks are remaining.
                </AlertDescription>
            </Alert>
        )}

        <Card>
            <CardHeader>
                <CardTitle>General Settings</CardTitle>
                <CardDescription>Manage your project's identity, timeline, and key features.</CardDescription>
            </CardHeader>
            <form onSubmit={handleSaveChanges}>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="projectName">Project Name</Label>
                        <Input 
                            id="projectName" 
                            name="name" 
                            value={project.name} 
                            onChange={handleInputChange} 
                            disabled={!canManage}
                        />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="startDate">Start Date</Label>
                            <div className="relative">
                                <Input 
                                    id="startDate" 
                                    name="startDate"
                                    type="date"
                                    min={today}
                                    value={project.startDate} 
                                    onChange={handleInputChange} 
                                    disabled={!canManage}
                                    className="pl-10"
                                />
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="endDate">End Date (Project Deadline)</Label>
                            <div className="relative">
                                <Input 
                                    id="endDate" 
                                    name="endDate"
                                    type="date"
                                    min={minEndDate}
                                    value={project.endDate} 
                                    onChange={handleInputChange} 
                                    disabled={!canManage}
                                    className="pl-10"
                                />
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea 
                            id="description" 
                            name="description" 
                            value={project.description} 
                            onChange={handleInputChange}
                            disabled={!canManage} 
                            rows={4}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="keyFeatures">Key Features (comma-separated)</Label>
                        <Textarea 
                            id="keyFeatures" 
                            name="keyFeatures" 
                            value={project.keyFeatures.join(', ')} 
                            onChange={handleInputChange} 
                            disabled={!canManage}
                            rows={3}
                        />
                    </div>
                </CardContent>
                {canManage && (
                    <CardFooter className="border-t px-6 py-4">
                        <Button type="submit">Save Changes</Button>
                    </CardFooter>
                )}
            </form>
        </Card>

        {isOwner && (
            <Card className="border-destructive/20 bg-destructive/5">
                <CardHeader>
                    <CardTitle className="text-destructive flex items-center gap-2">
                        <Trash2 className="h-5 w-5" />
                        Danger Zone
                    </CardTitle>
                    <CardDescription>
                        Once you delete a project, there is no going back. Please be certain.
                    </CardDescription>
                </CardHeader>
                <CardFooter className="px-6 py-4">
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive">Delete Project</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the 
                                    <strong> {project.name} </strong> project and all its associated data (tasks, sprints, and logs).
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDeleteProject} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                    Delete Project
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </CardFooter>
            </Card>
        )}
    </div>
  );
}
