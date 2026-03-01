
"use client";

import { History } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Issue, ActivityLog, UserRole } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';

type IssueStatus = 'To Do' | 'In Progress' | 'Review' | 'Done';

const statusToPriorityStyles = {
    High: 'bg-red-500/20 text-red-400 border-red-500/30',
    Medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    Low: 'bg-green-500/20 text-green-400 border-green-500/30',
}

function KanbanCard({ issue, isDraggable }: { issue: Issue, isDraggable: boolean }) {
  const handleDragStart = (e: React.DragEvent) => {
    if (!isDraggable) return;
    e.dataTransfer.setData('issueId', issue.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <Card 
      className={cn(
        "mb-3 bg-card/80 backdrop-blur-sm transition-all group border-transparent shadow-sm",
        isDraggable ? "hover:bg-card cursor-grab active:cursor-grabbing hover:border-primary/30" : "cursor-default"
      )}
      draggable={isDraggable}
      onDragStart={handleDragStart}
    >
      <CardContent className="p-3">
        <div className="flex justify-between items-start mb-1">
            <p className="text-sm font-semibold leading-tight tracking-tight">{issue.summary}</p>
        </div>
        <div className="flex items-center gap-1.5 mt-2">
          <Badge variant="outline" className={cn("text-[10px] px-1.5 h-4 font-bold uppercase", statusToPriorityStyles[issue.priority])}>
            {issue.priority}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function KanbanColumn({ 
    title, 
    issues, 
    onStatusChange, 
    isDraggable 
}: { 
    title: IssueStatus; 
    issues: Issue[], 
    onStatusChange: (issueId: string, newStatus: IssueStatus) => void;
    isDraggable: boolean;
}) {
  const handleDragOver = (e: React.DragEvent) => {
    if (!isDraggable) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    if (!isDraggable) return;
    const issueId = e.dataTransfer.getData('issueId');
    onStatusChange(issueId, title);
  };

  return (
    <div 
      className="flex-1 min-w-[280px] h-full"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="flex flex-col h-full bg-muted/20 rounded-xl border border-border/50">
        <div className="p-3 border-b bg-muted/30 rounded-t-xl flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</h3>
          <Badge variant="secondary" className="text-[10px] h-5 min-w-[20px] justify-center">{issues.length}</Badge>
        </div>
        <ScrollArea className="flex-grow p-3">
          {issues.map((issue) => (
            <KanbanCard key={issue.id} issue={issue} isDraggable={isDraggable} />
          ))}
          {issues.length === 0 && (
            <div className="h-20 border-2 border-dashed border-muted/50 flex items-center justify-center rounded-lg text-[10px] text-muted-foreground/60 italic">
              No tasks here
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}

interface KanbanBoardProps {
  issues: Issue[];
  activities: ActivityLog[];
  projectName: string;
  projectRole: UserRole | null;
  onStatusChange: (issueId: string, newStatus: IssueStatus) => void;
}

export default function KanbanBoard({ issues, activities, projectName, projectRole, onStatusChange }: KanbanBoardProps) {
  const columns: IssueStatus[] = ['To Do', 'In Progress', 'Review', 'Done'];
  
  // Clients can see the board but not move items. 
  // Managers, Scrum Masters, and Developers can move items.
  const isDraggable = projectRole !== 'Client' && projectRole !== null;

  return (
    <div className="flex flex-col lg:flex-row gap-4 items-start h-full">
      <div className="flex-grow flex gap-4 overflow-x-auto pb-2 px-1 min-h-[500px] scrollbar-thin w-full">
        {columns.map((status) => (
          <KanbanColumn
            key={status}
            title={status}
            issues={issues.filter((issue) => issue.status === status)}
            onStatusChange={onStatusChange}
            isDraggable={isDraggable}
          />
        ))}
      </div>

      <Card className="w-full lg:w-64 flex flex-col h-[500px] border-primary/10 shadow-sm bg-card/50">
        <CardHeader className="p-3 border-b bg-muted/30">
          <CardTitle className="text-[11px] font-bold flex items-center gap-2 uppercase tracking-widest text-primary/80">
            <History className="w-3 h-3" />
            Board Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-grow overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-3 space-y-3">
              {activities.map((log) => (
                <div key={log.id} className="text-[10px] space-y-0.5">
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-bold text-foreground">{log.userName}</span>
                    <span className="text-[8px] text-muted-foreground whitespace-nowrap">
                      {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-muted-foreground leading-snug">
                    {log.action}
                  </p>
                  <div className="h-px bg-muted/50 w-full mt-2" />
                </div>
              ))}
              {activities.length === 0 && (
                <div className="text-center py-10">
                  <p className="text-[10px] text-muted-foreground italic">No recent movements</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
