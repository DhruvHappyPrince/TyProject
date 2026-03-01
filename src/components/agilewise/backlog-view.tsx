
'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { 
  Plus, 
  Sparkles, 
  Loader2, 
  MoreHorizontal, 
  Eye, 
  Pencil, 
  Trash2, 
  ChevronDown, 
  ChevronRight,
  CalendarDays,
  Lock
} from 'lucide-react';
import type { Issue, Sprint, UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';
import { generateBacklogItemDetails } from '@/ai/flows/generate-backlog-item';
import { useToast } from '@/hooks/use-toast';
import { CreateSprintDialog } from './create-sprint-dialog';

const priorityStyles = {
  High: 'bg-red-500/20 text-red-400 border-red-500/30',
  Medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Low: 'bg-green-500/20 text-green-400 border-green-500/30',
};

interface BacklogViewProps {
  issues: Issue[];
  sprints: Sprint[];
  projectStartDate: string;
  projectEndDate: string;
  projectRole: UserRole | null;
  onAddIssue: (newIssue: Issue) => void;
  onUpdateIssue: (updatedIssue: Issue) => void;
  onDeleteIssue: (issueId: string) => void;
  onSprintCreated: (sprint: Sprint) => void;
  onDeleteSprint: (sprintId: string, issueBehavior: 'backlog' | 'delete' | string) => void;
  onMoveToSprint: (issueId: string, sprintId: string | null) => void;
}

export function BacklogView({ 
  issues, 
  sprints,
  projectStartDate,
  projectEndDate,
  projectRole,
  onAddIssue, 
  onUpdateIssue, 
  onDeleteIssue,
  onSprintCreated,
  onDeleteSprint,
  onMoveToSprint 
 }: BacklogViewProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [dialogMode, setDialogMode] = useState<'add' | 'edit' | 'view'>('add');
  const [activeIssueId, setActiveIssueId] = useState<string | null>(null);
  const [expandedSprints, setExpandedSprints] = useState<Record<string, boolean>>({ 'unassigned': true });
  
  // Delete Sprint State
  const [sprintToDelete, setSprintToDelete] = useState<Sprint | null>(null);
  const [deleteBehavior, setDeleteBehavior] = useState<'backlog' | 'delete' | string>('backlog');
  const [targetSprintId, setTargetSprintId] = useState<string>('');

  const { toast } = useToast();

  const isManagerOrScrumMaster = projectRole === 'Manager' || projectRole === 'Scrum Master';
  const isClient = projectRole === 'Client';

  const [formData, setFormData] = useState({
    description: '',
    summary: '',
    priority: 'Medium' as Issue['priority'],
    storyPoints: 0,
  });

  useEffect(() => {
    if (!isDialogOpen && !sprintToDelete) {
      document.body.style.pointerEvents = 'auto';
    }
  }, [isDialogOpen, sprintToDelete]);

  const toggleSprint = (sprintId: string) => {
    setExpandedSprints(prev => ({ ...prev, [sprintId]: !prev[sprintId] }));
  };

  const handleAiGenerate = async () => {
    if (!formData.description.trim()) {
      toast({ variant: 'destructive', title: 'Description required', description: 'Enter a description for AI analysis.' });
      return;
    }
    setIsGenerating(true);
    try {
      const details = await generateBacklogItemDetails({ description: formData.description });
      setFormData((prev) => ({ ...prev, summary: details.summary, priority: details.priority, storyPoints: details.storyPoints }));
      toast({ title: 'AI Generation Complete', description: 'Task details filled.' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Generation Failed', description: 'Try again or fill manually.' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEditIssueClick = (issue: Issue) => {
    setTimeout(() => {
      setActiveIssueId(issue.id);
      setFormData({
        description: issue.description || '',
        summary: issue.summary,
        priority: issue.priority,
        storyPoints: issue.storyPoints || 0,
      });
      setDialogMode('edit');
      setIsDialogOpen(true);
    }, 50);
  };

  const handleViewIssueClick = (issue: Issue) => {
    setTimeout(() => {
      setActiveIssueId(issue.id);
      setFormData({
        description: issue.description || '',
        summary: issue.summary,
        priority: issue.priority,
        storyPoints: issue.storyPoints || 0,
      });
      setDialogMode('view');
      setIsDialogOpen(true);
    }, 50);
  };

  const handleSubmit = () => {
    if (!formData.summary) {
      toast({ variant: 'destructive', title: 'Summary required', description: 'Provide a summary for the task.' });
      return;
    }
    
    if (dialogMode === 'add') {
      const newIssue: Issue = {
        id: `issue-${Date.now()}`,
        key: `AG-${issues.length + 11}`,
        summary: formData.summary,
        description: formData.description,
        priority: formData.priority,
        status: 'To Do',
        storyPoints: formData.storyPoints,
      };
      onAddIssue(newIssue);
    } else if (dialogMode === 'edit' && activeIssueId) {
      const original = issues.find(i => i.id === activeIssueId);
      if (original) {
        onUpdateIssue({ 
          ...original, 
          summary: formData.summary, 
          description: formData.description, 
          priority: formData.priority, 
          storyPoints: formData.storyPoints 
        });
      }
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ description: '', summary: '', priority: 'Medium', storyPoints: 0 });
    setActiveIssueId(null);
  };

  const handleDeleteSprintConfirm = () => {
    if (!sprintToDelete) return;
    const finalBehavior = deleteBehavior === 'move' ? targetSprintId : deleteBehavior;
    
    if (deleteBehavior === 'move' && !targetSprintId) {
      toast({ variant: 'destructive', title: 'Target Sprint required', description: 'Please select a sprint to move tasks to.' });
      return;
    }

    onDeleteSprint(sprintToDelete.id, finalBehavior);
    setSprintToDelete(null);
    setDeleteBehavior('backlog');
    setTargetSprintId('');
    toast({ title: 'Sprint Deleted', description: `${sprintToDelete.name} has been removed.` });
  };

  const productBacklog = issues.filter(i => !i.sprintId);
  const otherSprints = sprints.filter(s => s.id !== sprintToDelete?.id);

  const permissionMessage = isClient 
    ? "As a client, you do not need to manage project tasks." 
    : "You do not have the role or permission to perform this action.";

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-primary" />
            Sprint Planning
        </h3>
        
        <div className="flex gap-2">
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <span>
                            <CreateSprintDialog 
                                disabled={!isManagerOrScrumMaster}
                                onSprintCreated={onSprintCreated} 
                                projectStartDate={projectStartDate}
                                projectEndDate={projectEndDate}
                            />
                        </span>
                    </TooltipTrigger>
                    {!isManagerOrScrumMaster && (
                        <TooltipContent>
                            <p>{permissionMessage}</p>
                        </TooltipContent>
                    )}
                </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <span>
                            <Button 
                                disabled={!isManagerOrScrumMaster}
                                className="gap-2" 
                                onClick={() => { setDialogMode('add'); resetForm(); setIsDialogOpen(true); }}
                            >
                                {!isManagerOrScrumMaster && <Lock className="h-3 w-3" />}
                                <Plus className="h-4 w-4" />
                                Add Task
                            </Button>
                        </span>
                    </TooltipTrigger>
                    {!isManagerOrScrumMaster && (
                        <TooltipContent>
                            <p>{permissionMessage}</p>
                        </TooltipContent>
                    )}
                </Tooltip>
            </TooltipProvider>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]" onPointerDownOutside={(e) => {
          if (document.body.style.pointerEvents === 'none') {
            e.preventDefault();
          }
        }}>
          <DialogHeader>
            <DialogTitle>{dialogMode === 'add' ? 'New Task' : dialogMode === 'edit' ? 'Edit Task' : 'Task Details'}</DialogTitle>
            <DialogDescription>
              {dialogMode === 'view' ? 'Viewing the full details of this task.' : 'Refine the summary, priority, and estimation for this task.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="description">Requirement</Label>
              <Textarea
                id="description"
                placeholder="Describe what needs to be done..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                disabled={dialogMode === 'view'}
              />
            </div>
            {dialogMode !== 'view' && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="gap-2"
                onClick={handleAiGenerate}
                disabled={isGenerating || !formData.description.trim()}
              >
                {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                AI Generate Details
              </Button>
            )}
            <div className="grid gap-2">
              <Label htmlFor="summary">Summary</Label>
              <Input
                id="summary"
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                disabled={dialogMode === 'view'}
              />
            </div>
            {(dialogMode !== 'add' || formData.summary) && (
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select 
                    disabled={dialogMode === 'view'}
                    value={formData.priority}
                    onValueChange={(val: Issue['priority']) => setFormData({ ...formData, priority: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="storyPoints">Story Points</Label>
                  <Input
                    id="storyPoints"
                    type="number"
                    value={formData.storyPoints}
                    onChange={(e) => setFormData({ ...formData, storyPoints: parseInt(e.target.value) || 0 })}
                    disabled={dialogMode === 'view'}
                  />
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            {dialogMode !== 'view' && <Button onClick={handleSubmit}>Save Task</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Sprint Dialog */}
      <Dialog open={!!sprintToDelete} onOpenChange={(open) => !open && setSprintToDelete(null)}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Delete Sprint</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{sprintToDelete?.name}</strong>?
              {sprintToDelete?.issues && sprintToDelete.issues.length > 0 && (
                <span className="block mt-2 font-medium text-destructive">
                  This sprint contains {sprintToDelete.issues.length} tasks. How should they be handled?
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          {sprintToDelete?.issues && sprintToDelete.issues.length > 0 && (
            <div className="py-4 space-y-4">
              <RadioGroup value={deleteBehavior} onValueChange={setDeleteBehavior}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="backlog" id="move-backlog" />
                  <Label htmlFor="move-backlog" className="font-normal cursor-pointer">Move tasks to Product Backlog</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="move" id="move-sprint" />
                  <Label htmlFor="move-sprint" className="font-normal cursor-pointer">Move tasks to another sprint</Label>
                </div>
                {deleteBehavior === 'move' && (
                  <div className="pl-6 mt-2">
                    <Select value={targetSprintId} onValueChange={setTargetSprintId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select target sprint" />
                      </SelectTrigger>
                      <SelectContent>
                        {otherSprints.length > 0 ? (
                          otherSprints.map(s => (
                            <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                          ))
                        ) : (
                          <SelectItem value="none" disabled>No other sprints available</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="delete" id="delete-tasks" />
                  <Label htmlFor="delete-tasks" className="font-normal cursor-pointer text-destructive">Delete tasks permanently</Label>
                </div>
              </RadioGroup>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSprintToDelete(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteSprintConfirm}>Delete Sprint</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="space-y-6">
        {sprints.map(sprint => (
            <div key={sprint.id} className="border rounded-xl bg-card overflow-hidden shadow-sm">
                <div 
                    className="p-4 flex items-center justify-between bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors"
                >
                    <div className="flex items-center gap-3" onClick={() => toggleSprint(sprint.id)}>
                        {expandedSprints[sprint.id] ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        <h4 className="font-bold">{sprint.name}</h4>
                        <Badge variant={sprint.status === 'Active' ? 'default' : 'outline'} className="text-[10px] h-5">
                            {sprint.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground ml-2">
                            {sprint.startDate} — {sprint.endDate}
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-xs font-medium text-muted-foreground">
                            {sprint.issues.length} issues · {sprint.issues.reduce((sum, i) => sum + (i.storyPoints || 0), 0)} points
                        </span>
                        
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <span>
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            disabled={!isManagerOrScrumMaster}
                                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSprintToDelete(sprint);
                                            }}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </span>
                                </TooltipTrigger>
                                {!isManagerOrScrumMaster && (
                                    <TooltipContent>
                                        <p>{permissionMessage}</p>
                                    </TooltipContent>
                                )}
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                </div>
                {expandedSprints[sprint.id] && (
                    <div className="p-0 border-t">
                        <IssueTable 
                            issues={issues.filter(i => i.sprintId === sprint.id)} 
                            sprints={sprints}
                            isManageable={isManagerOrScrumMaster}
                            onUpdate={onUpdateIssue}
                            onDelete={onDeleteIssue}
                            onMove={onMoveToSprint}
                            onEdit={handleEditIssueClick}
                            onView={handleViewIssueClick}
                            isClient={isClient}
                        />
                    </div>
                )}
            </div>
        ))}

        <div className="border rounded-xl bg-card overflow-hidden shadow-sm">
            <div 
                className="p-4 flex items-center justify-between bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => toggleSprint('unassigned')}
            >
                <div className="flex items-center gap-3">
                    {expandedSprints['unassigned'] ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    <h4 className="font-bold">Product Backlog</h4>
                    <Badge variant="outline" className="text-[10px] h-5">Unassigned</Badge>
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                    {productBacklog.length} items
                </span>
            </div>
            {expandedSprints['unassigned'] && (
                <div className="p-0 border-t">
                    <IssueTable 
                        issues={productBacklog} 
                        sprints={sprints}
                        isManageable={isManagerOrScrumMaster}
                        onUpdate={onUpdateIssue}
                        onDelete={onDeleteIssue}
                        onMove={onMoveToSprint}
                        onEdit={handleEditIssueClick}
                        onView={handleViewIssueClick}
                        isClient={isClient}
                    />
                </div>
            )}
        </div>
      </div>
    </div>
  );
}

function IssueTable({ 
  issues, 
  sprints, 
  isManageable,
  onUpdate, 
  onDelete, 
  onMove,
  onEdit,
  onView,
  isClient
}: { 
    issues: Issue[], 
    sprints: Sprint[],
    isManageable: boolean,
    onUpdate: (i: Issue) => void, 
    onDelete: (id: string) => void,
    onMove: (issueId: string, sprintId: string | null) => void,
    onEdit: (issue: Issue) => void,
    onView: (issue: Issue) => void,
    isClient: boolean
}) {
    const permissionMessage = isClient 
        ? "As a client, you do not need to manage project tasks." 
        : "You do not have permission to edit tasks.";

    return (
        <Table>
          <TableHeader className="bg-muted/10">
            <TableRow>
              <TableHead className="w-[80px] pl-6">Key</TableHead>
              <TableHead>Summary</TableHead>
              <TableHead className="w-[100px]">Priority</TableHead>
              <TableHead className="w-[80px] text-center">Points</TableHead>
              <TableHead className="w-[120px]">Status</TableHead>
              <TableHead className="w-[50px] pr-6"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {issues.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-16 text-center text-muted-foreground italic text-xs">
                  No items assigned.
                </TableCell>
              </TableRow>
            ) : (
              issues.map((issue) => (
                <TableRow key={issue.id} className="group">
                  <TableCell className="pl-6 font-mono text-[10px] text-muted-foreground">{issue.key}</TableCell>
                  <TableCell className="font-medium">{issue.summary}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("text-[9px] px-1.5 h-4 uppercase", priorityStyles[issue.priority])}>
                      {issue.priority}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center text-xs text-muted-foreground">
                    {issue.storyPoints ?? '-'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-[9px] h-4">{issue.status}</Badge>
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-7 w-7 p-0">
                          <MoreHorizontal className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel className="text-[10px]">Actions</DropdownMenuLabel>
                        <DropdownMenuItem onSelect={() => onView(issue)}>
                          <Eye className="mr-2 h-3 w-3" /> View
                        </DropdownMenuItem>
                        
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <DropdownMenuItem 
                                        disabled={!isManageable} 
                                        onSelect={(e) => {
                                            if (!isManageable) {
                                                e.preventDefault();
                                                return;
                                            }
                                            onEdit(issue);
                                        }}
                                    >
                                        <Pencil className="mr-2 h-3 w-3" /> Edit
                                    </DropdownMenuItem>
                                </TooltipTrigger>
                                {!isManageable && (
                                    <TooltipContent side="left">
                                        <p>{permissionMessage}</p>
                                    </TooltipContent>
                                )}
                            </Tooltip>
                        </TooltipProvider>

                        {isManageable && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel className="text-[10px]">Move to</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => onMove(issue.id, null)} disabled={!issue.sprintId}>
                                Backlog
                            </DropdownMenuItem>
                            {sprints.map(s => (
                                <DropdownMenuItem key={s.id} onClick={() => onMove(issue.id, s.id)} disabled={issue.sprintId === s.id}>
                                    {s.name}
                                </DropdownMenuItem>
                            ))}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => onDelete(issue.id)}>
                              <Trash2 className="mr-2 h-3 w-3" /> Delete
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
    )
}
