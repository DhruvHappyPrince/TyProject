
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Zap, AlertTriangle, CheckCircle2, BarChart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { predictProjectTimeline } from '@/ai/flows/ai-powered-timeline-prediction';
import type { AIPoweredTimelinePredictionOutput, AIPoweredTimelinePredictionInput } from '@/ai/flows/ai-powered-timeline-prediction';
import type { Project } from '@/lib/types';
import { clientRequests } from '@/lib/data';

export function TimelinePredictionCard({ project }: { project: Project }) {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [prediction, setPrediction] = useState<AIPoweredTimelinePredictionOutput | null>(null);

    const handlePredictTimeline = async () => {
        setIsLoading(true);
        setPrediction(null);
        try {
            const currentSprint = project.sprints.find(s => s.id === project.currentSprintId);
            
            // Calculate project-wide metrics
            const totalPointsCompleted = project.sprints.reduce((acc, sprint) => {
                return acc + sprint.issues.filter(i => i.status === 'Done').reduce((sum, task) => sum + (task.storyPoints || 0), 0);
            }, 0);

            const remainingInSprints = project.sprints.flatMap(s => s.issues).filter(i => i.status !== 'Done');
            const remainingInBacklog = project.backlog;
            
            const allRemainingTasks = [...remainingInSprints, ...remainingInBacklog].map(i => ({
                name: i.summary,
                estimatedDurationDays: i.storyPoints ? Math.ceil(i.storyPoints / 2) : 2 // Heuristic: 1 point ~ 0.5 days
            }));

            const input: AIPoweredTimelinePredictionInput = {
                projectName: project.name,
                currentProgressSummary: `Project timeline: ${project.startDate} to ${project.endDate}. Total completed story points: ${totalPointsCompleted}. Currently executing ${currentSprint?.name || 'Initial Planning'}. ${project.backlog.length} items remain in product backlog.`,
                initialDeadline: new Date(project.endDate).toISOString(),
                remainingTasks: allRemainingTasks,
                newClientRequests: clientRequests.filter(r => r.projectId === project.id && r.status === 'Pending').map(r => ({ description: r.description }))
            }

            const result = await predictProjectTimeline(input);
            setPrediction(result);
            toast({
                title: 'Timeline Prediction Complete',
                description: 'AI has analyzed the project scope and remaining timeline.',
            });
        } catch (error) {
            console.error('Error predicting timeline:', error);
            toast({
                variant: 'destructive',
                title: 'Prediction Failed',
                description: 'Could not generate a timeline prediction. Check your project dates.',
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-accent" />
                    <span>AI Timeline Prediction</span>
                </CardTitle>
                <CardDescription>Comprehensive project health analysis</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {isLoading && (
                    <div className="flex flex-col items-center justify-center h-48 border-2 border-dashed rounded-lg bg-muted/10">
                        <Loader2 className="w-8 h-8 animate-spin text-primary mb-2" />
                        <p className="text-sm font-medium">Analyzing project scope...</p>
                        <p className="text-xs text-muted-foreground mt-1">Consulting Gemini AI</p>
                    </div>
                )}

                {!isLoading && !prediction && (
                    <div className="flex flex-col items-center justify-center h-48 border-2 border-dashed rounded-lg bg-muted/5">
                        <BarChart className="w-10 h-10 text-muted-foreground/40 mb-3" />
                        <p className="text-sm text-muted-foreground text-center px-4">
                            Run AI analysis to predict if the project will meet the {new Date(project.endDate).toLocaleDateString()} deadline.
                        </p>
                    </div>
                )}

                {!isLoading && prediction && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className={`flex items-start gap-3 p-4 rounded-lg border ${prediction.isProjectOnTrack ? 'bg-green-500/5 border-green-500/20' : 'bg-destructive/5 border-destructive/20'}`}>
                            {prediction.isProjectOnTrack ? (
                                <CheckCircle2 className="w-6 h-6 text-green-500 mt-1 shrink-0" />
                            ) : (
                                <AlertTriangle className="w-6 h-6 text-destructive mt-1 shrink-0" />
                            )}
                            <div>
                                <h4 className={`font-bold ${prediction.isProjectOnTrack ? 'text-green-600 dark:text-green-400' : 'text-destructive'}`}>
                                    {prediction.isProjectOnTrack ? 'Timeline is Healthy' : 'Deadline at Risk'}
                                </h4>
                                <p className="text-xs text-muted-foreground mt-1 font-medium">
                                    Predicted End: {new Date(prediction.predictedCompletionDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    {prediction.estimatedDelayDays && ` (${prediction.estimatedDelayDays}d over)`}
                                </p>
                            </div>
                        </div>
                        <div className="bg-muted/30 p-3 rounded-lg">
                            <h5 className="font-bold text-[10px] uppercase tracking-wider text-muted-foreground mb-1">AI Reasoning</h5>
                            <p className="text-xs leading-relaxed">{prediction.reasoning}</p>
                        </div>
                        <div className="space-y-2">
                            <h5 className="font-bold text-[10px] uppercase tracking-wider text-muted-foreground">Strategic Actions</h5>
                            <div className="space-y-1">
                                {prediction.suggestedActions.slice(0, 3).map((action, i) => (
                                    <div key={i} className="flex items-center gap-2 text-xs">
                                        <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                                        <span>{action}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <Button onClick={handlePredictTimeline} disabled={isLoading} className="w-full">
                    {isLoading ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Assessing...</>
                    ) : (
                        prediction ? "Update Prediction" : "Predict Project Timeline"
                    )}
                </Button>
            </CardContent>
        </Card>
    );
}
