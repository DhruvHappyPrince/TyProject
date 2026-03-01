
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { projects as allProjects } from "@/lib/data";
import Link from 'next/link';
import { CreateProjectDialog } from "@/components/agilewise/create-project-dialog";
import { Briefcase, FolderKanban, Star, Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function Dashboard() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
        <h2 className="text-2xl font-bold">Please login to continue</h2>
        <Link href="/login">
          <Button>Go to Login</Button>
        </Link>
      </div>
    );
  }

  // Ensure robust matching by using user.id (which should be user-1 for dhruv9rajput@gmail.com)
  const managedProjects = allProjects.filter(p => p.ownerId === user.id);
  
  const collaborativeProjects = allProjects.filter(p => 
    p.ownerId !== user.id && p.team.some(member => member.id === user.id)
  );

  return (
    <div className="space-y-10">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FolderKanban className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold tracking-tight">Projects I Manage</h2>
          </div>
          <CreateProjectDialog />
        </div>
        <p className="text-muted-foreground mb-6">Projects you created and lead as a Manager.</p>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {managedProjects.length > 0 ? (
            managedProjects.map(project => (
              <ProjectCard key={project.id} project={project} />
            ))
          ) : (
            <div className="col-span-full py-12 text-center bg-muted/20 border-2 border-dashed rounded-lg">
              <FolderKanban className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">No managed projects</h3>
              <p className="text-muted-foreground">Click "Create Project" to get started.</p>
            </div>
          )}
        </div>
      </div>

      <Separator />

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Star className="w-6 h-6 text-accent" />
          <h2 className="text-2xl font-bold tracking-tight">Shared With Me</h2>
        </div>
        <p className="text-muted-foreground mb-6">Projects where you are contributing as a team member or stakeholder.</p>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {collaborativeProjects.length > 0 ? (
            collaborativeProjects.map(project => (
              <ProjectCard key={project.id} project={project} />
            ))
          ) : (
            <div className="col-span-full py-12 text-center bg-muted/20 border-2 border-dashed rounded-lg">
              <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">No shared projects yet</h3>
              <p className="text-muted-foreground">When you are added to a team, projects will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ project }: { project: any }) {
  // Calculate a mock progress based on tasks if needed, or stick to a static value for demo
  const doneCount = project.sprints?.[0]?.issues?.filter((i: any) => i.status === 'Done').length || 0;
  const totalCount = (project.sprints?.[0]?.issues?.length || 0) + (project.backlog?.length || 0);
  const progress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <Card className="flex flex-col group hover:border-primary/50 transition-all shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="truncate mr-2">{project.name}</span>
          <Link href={`/project/${project.id}`}>
            <Button variant="outline" size="sm">View</Button>
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-2 h-10">{project.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-medium">
            <span>Overall Progress</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} aria-label={`${progress}% complete`} className="h-2" />
        </div>
      </CardContent>
    </Card>
  );
}
