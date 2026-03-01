
"use client";

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Sprint } from '@/lib/types';
import { format, parseISO, isAfter, isBefore, addDays } from 'date-fns';

interface CreateSprintDialogProps {
  onSprintCreated: (sprint: Sprint) => void;
  projectStartDate: string;
  projectEndDate: string;
  disabled?: boolean;
}

export function CreateSprintDialog({ 
  onSprintCreated, 
  projectStartDate, 
  projectEndDate,
  disabled = false
}: CreateSprintDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  
  const getInitialStartDate = () => {
    const today = new Date();
    const pStart = parseISO(projectStartDate);
    const start = isAfter(today, pStart) ? today : pStart;
    return format(start, 'yyyy-MM-dd');
  };

  const getInitialEndDate = () => {
    const start = parseISO(getInitialStartDate());
    const defaultEnd = addDays(start, 14);
    const pEnd = parseISO(projectEndDate);
    const end = isBefore(defaultEnd, pEnd) ? defaultEnd : pEnd;
    return format(end, 'yyyy-MM-dd');
  };

  const [formData, setFormData] = useState({
    name: '',
    goal: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    if (open) {
      setFormData({
        name: '',
        goal: '',
        startDate: getInitialStartDate(),
        endDate: getInitialEndDate(),
      });
    }
  }, [open, projectStartDate, projectEndDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    
    if (!formData.name) {
      toast({ variant: 'destructive', title: 'Name required', description: 'Please name your sprint.' });
      return;
    }

    const sStart = parseISO(formData.startDate);
    const sEnd = parseISO(formData.endDate);
    const pStart = parseISO(projectStartDate);
    const pEnd = parseISO(projectEndDate);

    if (isBefore(sStart, pStart) || isAfter(sEnd, pEnd)) {
      toast({ 
        variant: 'destructive', 
        title: 'Invalid Dates', 
        description: 'Sprint must be within the project timeline.' 
      });
      return;
    }

    if (isAfter(sStart, sEnd)) {
      toast({ 
        variant: 'destructive', 
        title: 'Invalid Timeline', 
        description: 'Sprint end date must be after the start date.' 
      });
      return;
    }

    const newSprint: Sprint = {
      id: `sprint-${Date.now()}`,
      name: formData.name,
      goal: formData.goal,
      startDate: formData.startDate,
      endDate: formData.endDate,
      issues: [],
      status: 'Planned',
    };

    onSprintCreated(newSprint);
    toast({ title: 'Sprint Created', description: `${newSprint.name} is now ready for planning.` });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2" disabled={disabled}>
          {disabled && <Lock className="h-3 w-3" />}
          <Plus className="h-4 w-4" />
          Create Sprint
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Sprint</DialogTitle>
            <DialogDescription>
              Define the goal and duration for this upcoming sprint. It must fall within the project timeline ({projectStartDate} to {projectEndDate}).
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Sprint Name</Label>
              <Input
                id="name"
                placeholder="e.g., Sprint 4 - Checkout Optimization"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="goal">Sprint Goal</Label>
              <Textarea
                id="goal"
                placeholder="What do we want to achieve?"
                value={formData.goal}
                onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  min={projectStartDate}
                  max={projectEndDate}
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  min={formData.startDate || projectStartDate}
                  max={projectEndDate}
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create Sprint</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
