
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
import { PlusCircle, UploadCloud, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { extractProjectDetailsFromSRS } from '@/ai/flows/automated-srs-extraction';
import type { AutomatedSRSExtractionOutput } from '@/ai/flows/automated-srs-extraction';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { format, addDays, parseISO } from 'date-fns';

interface CreateProjectDialogProps {
  isCard?: boolean;
}

export function CreateProjectDialog({ isCard = false }: CreateProjectDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [projectDetails, setProjectDetails] = useState<Partial<AutomatedSRSExtractionOutput & { startDate: string, endDate: string }>>({
    startDate: '',
    endDate: '',
  });
  const [today, setToday] = useState('');
  const [minEndDate, setMinEndDate] = useState('');
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    // Set initial dates on mount to avoid hydration mismatch
    const now = new Date();
    const todayStr = format(now, 'yyyy-MM-dd');
    const tomorrowStr = format(addDays(now, 1), 'yyyy-MM-dd');
    const monthFromNowStr = format(addDays(now, 30), 'yyyy-MM-dd');
    
    setToday(todayStr);
    setMinEndDate(tomorrowStr);
    setProjectDetails(prev => ({
      ...prev,
      startDate: todayStr,
      endDate: monthFromNowStr,
    }));
  }, []);

  // Sync minEndDate whenever startDate changes
  useEffect(() => {
    if (projectDetails.startDate) {
      try {
        const startDateObj = parseISO(projectDetails.startDate);
        const dayAfterStart = addDays(startDateObj, 1);
        const minEndStr = format(dayAfterStart, 'yyyy-MM-dd');
        
        // Ensure minEndDate is at least tomorrow (strictly future)
        const now = new Date();
        const tomorrowStr = format(addDays(now, 1), 'yyyy-MM-dd');
        const absoluteMinEnd = minEndStr > tomorrowStr ? minEndStr : tomorrowStr;
        
        setMinEndDate(absoluteMinEnd);

        // If current end date is now invalid compared to the new start date, push it forward
        if (projectDetails.endDate && projectDetails.endDate < absoluteMinEnd) {
          setProjectDetails(prev => ({ ...prev, endDate: absoluteMinEnd }));
        }
      } catch (e) {
        // Handle potential parsing errors silently during typing
      }
    }
  }, [projectDetails.startDate]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsLoading(true);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const dataUri = reader.result as string;
        try {
          const result = await extractProjectDetailsFromSRS({ srsDataUri: dataUri });
          setProjectDetails(prev => ({
            ...prev,
            ...result,
          }));
          toast({
            title: 'SRS Extracted Successfully',
            description: 'Project details have been pre-filled from the document.',
          });
        } catch (error) {
          console.error('Error extracting SRS:', error);
          toast({
            variant: 'destructive',
            title: 'Extraction Failed',
            description: 'Could not extract details from the SRS document.',
          });
        } finally {
          setIsLoading(false);
        }
      };
      reader.onerror = (error) => {
        console.error('Error reading file:', error);
        toast({
          variant: 'destructive',
          title: 'File Read Error',
          description: 'Could not read the selected file.',
        });
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error processing file:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred.',
      });
      setIsLoading(false);
    }
  };

  const handleCreateProject = () => {
    if (!projectDetails.projectName) {
      toast({ variant: "destructive", title: "Missing Name", description: "Please provide a project name." });
      return;
    }

    toast({
      title: 'Project Created!',
      description: `${projectDetails.projectName} has been successfully created.`,
    });
    setOpen(false);
    
    // Reset form
    const now = new Date();
    setProjectDetails({
      startDate: format(now, 'yyyy-MM-dd'),
      endDate: format(addDays(now, 30), 'yyyy-MM-dd'),
      projectName: '',
      description: '',
      keyFeatures: [],
    });
    setFileName('');
  };
  
  const triggerContent = isCard ? (
    <Card className="flex flex-col items-center justify-center border-2 border-dashed bg-muted/40 hover:border-primary/60 hover:bg-muted/80 transition-colors cursor-pointer min-h-[350px]">
        <div className="text-center p-6">
            <PlusCircle className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">Create New Project</h3>
            <p className="mt-1 text-sm text-muted-foreground">Start by setting up a new project from scratch or by uploading an SRS document.</p>
        </div>
    </Card>
  ) : (
    <Button>
      <PlusCircle className="mr-2 h-4 w-4" />
      Create Project
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{triggerContent}</DialogTrigger>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Create New Project</DialogTitle>
          <DialogDescription>
            Fill in the details below or upload an SRS document to get started.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="srs-upload">
                Upload SRS Document (Optional)
            </Label>
            <div className="relative">
                <Input id="srs-upload" type="file" onChange={handleFileChange} className="pl-12" accept=".pdf,.doc,.docx,.txt" disabled={isLoading} />
                <UploadCloud className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>
            {isLoading && <p className="text-sm text-muted-foreground flex items-center"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing "{fileName}"...</p>}
            {!isLoading && fileName && <p className="text-sm text-muted-foreground">Extracted details from "{fileName}".</p>}
          </div>

          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="project-name">Project Name</Label>
              <Input id="project-name" value={projectDetails.projectName || ''} onChange={(e) => setProjectDetails(p => ({...p, projectName: e.target.value}))} />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="start-date">Start Date</Label>
                <Input 
                  id="start-date" 
                  type="date" 
                  min={today}
                  value={projectDetails.startDate} 
                  onChange={(e) => setProjectDetails(p => ({ ...p, startDate: e.target.value }))} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="end-date">End Date</Label>
                <Input 
                  id="end-date" 
                  type="date" 
                  min={minEndDate}
                  value={projectDetails.endDate} 
                  onChange={(e) => setProjectDetails(p => ({...p, endDate: e.target.value}))} 
                />
              </div>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={projectDetails.description || ''} onChange={(e) => setProjectDetails(p => ({...p, description: e.target.value}))} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="key-features">Key Features (comma-separated)</Label>
            <Textarea id="key-features" value={projectDetails.keyFeatures?.join(', ') || ''} onChange={(e) => setProjectDetails(p => ({...p, keyFeatures: e.target.value.split(',').map(s => s.trim())}))}/>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateProject}>Create Project</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
