
"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  LayoutDashboard,
  CalendarDays,
  BarChart3,
  Users,
  MessageSquare,
  FileText,
  Settings,
  Lock,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { useAuth } from "@/hooks/use-auth";
import { projects, clientRequests } from "@/lib/data";
import KanbanBoard from "@/components/agilewise/kanban-board";
import { ProjectReports } from "@/components/agilewise/project-reports";
import { notFound, useParams } from "next/navigation";
import { BacklogView } from "@/components/agilewise/backlog-view";
import { TeamView } from "@/components/agilewise/team-view";
import { ProjectChat } from "@/components/agilewise/project-chat";
import { ClientRequestsView } from "@/components/agilewise/client-requests-view";
import { ProjectSettings } from "@/components/agilewise/project-settings";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { Issue, ActivityLog, Sprint, UserRole } from "@/lib/types";

export default function ProjectPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const initialProject = projects.find((p) => p.id === params.id);
  const initialized = useRef(false);

  // Shared state for all project issues and sprints
  const [projectIssues, setProjectIssues] = useState<Issue[]>([]);
  const [projectSprints, setProjectSprints] = useState<Sprint[]>([]);
  const [projectActivities, setProjectActivities] = useState<ActivityLog[]>([]);

  useEffect(() => {
    if (initialProject && !initialized.current) {
      // Map mock issues to have sprintIds based on the mock sprints
      const allIssues: Issue[] = [];
      const sprints = initialProject.sprints.map(s => {
          const sprintIssues = s.issues.map(i => ({ ...i, sprintId: s.id }));
          allIssues.push(...sprintIssues);
          return { ...s, issues: sprintIssues, status: (s.id === initialProject.currentSprintId ? 'Active' : 'Planned') as Sprint['status'] };
      });
      
      setProjectIssues([...allIssues, ...initialProject.backlog]);
      setProjectSprints(sprints);
      setProjectActivities(initialProject.activities || []);
      initialized.current = true;
    }
  }, [initialProject]);

  if (!initialProject) {
    notFound();
  }
  
  const projectMember = initialProject.team.find(m => m.id === user?.id);
  
  // A user can access if they are the owner, a team member, or a global Manager (for prototype/admin purposes)
  const canAccess = user?.id === initialProject.ownerId || !!projectMember || user?.role === 'Manager';
  
  // Determine role in this specific project
  let projectRole: UserRole | null = null;
  if (user?.id === initialProject.ownerId) {
    projectRole = 'Manager';
  } else if (projectMember) {
    projectRole = projectMember.role;
  } else if (user?.role === 'Manager') {
    projectRole = 'Manager';
  }

  if (!canAccess) {
    return (
        <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
            <div className="bg-destructive/10 p-4 rounded-full">
                <Lock className="w-12 h-12 text-destructive" />
            </div>
            <div className="text-center">
                <h2 className="text-2xl font-bold">Access Denied</h2>
                <p className="text-muted-foreground">You do not have permission to view this project's workspace.</p>
            </div>
        </div>
    )
  }

  const isClient = projectRole === 'Client';
  const isTechRole = ['Developer', 'Tester', 'QA', 'QC'].includes(projectRole || '');

  // Helper to sync sprint issue lists with projectIssues
  const getUpdatedSprints = (newIssues: Issue[]) => {
    return projectSprints.map(s => ({
        ...s,
        issues: newIssues.filter(i => i.sprintId === s.id)
    }));
  };

  const handleStatusChange = (issueId: string, newStatus: Issue['status']) => {
    const issueToUpdate = projectIssues.find(i => i.id === issueId);
    if (!issueToUpdate || issueToUpdate.status === newStatus) return;

    const oldStatus = issueToUpdate.status;
    const updatedIssues = projectIssues.map(issue => 
      issue.id === issueId ? { ...issue, status: newStatus } : issue
    );

    setProjectIssues(updatedIssues);
    setProjectSprints(getUpdatedSprints(updatedIssues));

    const newLog: ActivityLog = {
      id: `act-${Date.now()}`,
      userId: user?.id || 'unknown',
      userName: user?.name || 'Someone',
      action: `moved "${issueToUpdate.summary}" from ${oldStatus} to ${newStatus}`,
      timestamp: new Date().toISOString()
    };
    setProjectActivities(prev => [newLog, ...prev]);
  };

  const handleAddIssue = (newIssue: Issue) => {
    const updated = [newIssue, ...projectIssues];
    setProjectIssues(updated);
    setProjectSprints(getUpdatedSprints(updated));
    
    setProjectActivities(prev => [{
      id: `act-${Date.now()}`,
      userId: user?.id || 'unknown',
      userName: user?.name || 'Someone',
      action: `added "${newIssue.summary}" to the backlog`,
      timestamp: new Date().toISOString()
    }, ...prev]);
  };

  const handleUpdateIssue = (updatedIssue: Issue) => {
    const updated = projectIssues.map(i => i.id === updatedIssue.id ? updatedIssue : i);
    setProjectIssues(updated);
    setProjectSprints(getUpdatedSprints(updated));

    setProjectActivities(prev => [{
      id: `act-${Date.now()}`,
      userId: user?.id || 'unknown',
      userName: user?.name || 'Someone',
      action: `updated details for "${updatedIssue.summary}"`,
      timestamp: new Date().toISOString()
    }, ...prev]);
  };

  const handleDeleteIssue = (issueId: string) => {
    const issueToDelete = projectIssues.find(i => i.id === issueId);
    if (!issueToDelete) return;

    const updated = projectIssues.filter(i => i.id !== issueId);
    setProjectIssues(updated);
    setProjectSprints(getUpdatedSprints(updated));

    setProjectActivities(prev => [{
      id: `act-${Date.now()}`,
      userId: user?.id || 'unknown',
      userName: user?.name || 'Someone',
      action: `deleted task "${issueToDelete.summary}"`,
      timestamp: new Date().toISOString()
    }, ...prev]);
  };

  const handleSprintCreated = (newSprint: Sprint) => {
    setProjectSprints(prev => [...prev, newSprint]);
    setProjectActivities(prev => [{
        id: `act-${Date.now()}`,
        userId: user?.id || 'unknown',
        userName: user?.name || 'Someone',
        action: `created new sprint: ${newSprint.name}`,
        timestamp: new Date().toISOString()
    }, ...prev]);
  };

  const handleDeleteSprint = (sprintId: string, issueBehavior: 'backlog' | 'delete' | string) => {
    let updatedIssues = [...projectIssues];
    if (issueBehavior === 'delete') {
      updatedIssues = updatedIssues.filter(i => i.sprintId === sprintId);
    } else if (issueBehavior === 'backlog') {
      updatedIssues = updatedIssues.map(i => i.sprintId === sprintId ? { ...i, sprintId: undefined } : i);
    } else {
      updatedIssues = updatedIssues.map(i => i.sprintId === sprintId ? { ...i, sprintId: issueBehavior } : i);
    }

    const deletedSprint = projectSprints.find(s => s.id === sprintId);
    const updatedSprints = projectSprints.filter(s => s.id !== sprintId);

    setProjectIssues(updatedIssues);
    setProjectSprints(updatedSprints);

    setProjectActivities(prev => [{
        id: `act-${Date.now()}`,
        userId: user?.id || 'unknown',
        userName: user?.name || 'Someone',
        action: `deleted sprint: ${deletedSprint?.name}`,
        timestamp: new Date().toISOString()
    }, ...prev]);
  };

  const handleMoveToSprint = (issueId: string, sprintId: string | null) => {
    const updated = projectIssues.map(i => i.id === issueId ? { ...i, sprintId: sprintId || undefined } : i);
    const issue = projectIssues.find(i => i.id === issueId);
    const sprint = projectSprints.find(s => s.id === sprintId);

    setProjectIssues(updated);
    setProjectSprints(getUpdatedSprints(updated));

    setProjectActivities(prev => [{
        id: `act-${Date.now()}`,
        userId: user?.id || 'unknown',
        userName: user?.name || 'Someone',
        action: `moved "${issue?.summary}" to ${sprint ? sprint.name : 'Product Backlog'}`,
        timestamp: new Date().toISOString()
    }, ...prev]);
  };

  const projectClientRequests = clientRequests.filter(r => r.projectId === initialProject.id);
  const activeSprint = projectSprints.find(s => s.status === 'Active');
  const boardIssues = projectIssues.filter(i => i.sprintId === activeSprint?.id);

  const currentProject = {
    ...initialProject,
    sprints: projectSprints,
    backlog: projectIssues.filter(i => !i.sprintId),
    activities: projectActivities,
  };

  const restrictedTabMessage = "As a client, you do not need to manage this section.";
  const techRestrictedSettings = "Only the Project Manager or Scrum Master can access project settings.";

  return (
    <div className="flex flex-col h-full space-y-8">
        <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-4xl font-extrabold tracking-tight">{initialProject.name}</h1>
              {projectRole && (
                <Badge variant="outline" className="text-xs px-3 py-1 font-bold uppercase tracking-widest border-primary text-primary">
                  My Role: {projectRole}
                </Badge>
              )}
            </div>
            
            <div className="space-y-6 bg-card p-8 rounded-2xl border shadow-md">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Core Project Summary</h2>
                <p className="text-xl text-foreground/90 leading-relaxed font-medium italic">
                  {initialProject.description}
                </p>
              </div>
              <Separator className="opacity-40" />
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Extracted Features & Modules</h3>
                <div className="flex flex-wrap gap-3">
                  {initialProject.keyFeatures.map((feature, i) => (
                    <Badge key={i} variant="secondary" className="px-4 py-2 text-sm bg-primary/5 text-primary border-primary/20 hover:bg-primary/10 transition-colors rounded-lg">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
        </div>

      <TooltipProvider>
        <Tabs defaultValue="board" className="flex-grow flex flex-col">
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-4 md:grid-cols-7">
            <TabsTrigger value="board"><LayoutDashboard className="w-4 h-4 mr-2" />Board</TabsTrigger>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <TabsTrigger value="backlog" disabled={isClient}>
                    <CalendarDays className="w-4 h-4 mr-2" />Planning
                  </TabsTrigger>
                </span>
              </TooltipTrigger>
              {isClient && <TooltipContent><p>{restrictedTabMessage}</p></TooltipContent>}
            </Tooltip>

            <TabsTrigger value="reports"><BarChart3 className="w-4 h-4 mr-2" />Reports</TabsTrigger>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <TabsTrigger value="team" disabled={isClient}>
                    <Users className="w-4 h-4 mr-2" />Team
                  </TabsTrigger>
                </span>
              </TooltipTrigger>
              {isClient && <TooltipContent><p>{restrictedTabMessage}</p></TooltipContent>}
            </Tooltip>

            <TabsTrigger value="chat"><MessageSquare className="w-4 h-4 mr-2" />Chat</TabsTrigger>
            <TabsTrigger value="requests"><FileText className="w-4 h-4 mr-2" />Requests</TabsTrigger>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <TabsTrigger value="settings" disabled={isTechRole}>
                    <Settings className="w-4 h-4 mr-2" />Settings
                  </TabsTrigger>
                </span>
              </TooltipTrigger>
              {isTechRole && <TooltipContent><p>{techRestrictedSettings}</p></TooltipContent>}
            </Tooltip>
          </TabsList>

          <TabsContent value="board" className="flex-grow mt-5">
            <KanbanBoard 
              issues={boardIssues} 
              activities={projectActivities}
              projectName={initialProject.name} 
              projectRole={projectRole}
              onStatusChange={handleStatusChange} 
            />
          </TabsContent>
          <TabsContent value="backlog" className="mt-5">
            {!isClient && (
              <BacklogView 
                issues={projectIssues} 
                sprints={projectSprints}
                projectStartDate={initialProject.startDate}
                projectEndDate={initialProject.endDate}
                projectRole={projectRole}
                onAddIssue={handleAddIssue} 
                onUpdateIssue={handleUpdateIssue}
                onDeleteIssue={handleDeleteIssue}
                onSprintCreated={handleSprintCreated}
                onDeleteSprint={handleDeleteSprint}
                onMoveToSprint={handleMoveToSprint}
              />
            )}
          </TabsContent>
          <TabsContent value="reports" className="mt-5">
            <ProjectReports project={currentProject} />
          </TabsContent>
          <TabsContent value="team" className="mt-5">
            {!isClient && (
              <>
                <h2 className="text-2xl font-semibold mb-4">Team Members</h2>
                <TeamView team={initialProject.team} projectRole={projectRole} />
              </>
            )}
          </TabsContent>
          <TabsContent value="chat" className="mt-5 -mx-6 -mb-4 border rounded-lg overflow-hidden">
            <ProjectChat projectId={initialProject.id} />
          </TabsContent>
          <TabsContent value="requests" className="mt-5">
              <h2 className="text-2xl font-semibold mb-4">Client Requests</h2>
              <ClientRequestsView requests={projectClientRequests} projectRole={projectRole} />
          </TabsContent>
          <TabsContent value="settings" className="mt-5">
            {!isTechRole && <ProjectSettings project={initialProject} projectRole={projectRole} />}
          </TabsContent>
        </Tabs>
      </TooltipProvider>
    </div>
  );
}
