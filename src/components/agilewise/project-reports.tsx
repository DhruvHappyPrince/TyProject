
"use client";

import { BurndownChart } from "./burndown-chart";
import { VelocityChart } from "./velocity-chart";
import { TimelinePredictionCard } from "./timeline-prediction-card";
import type { Project } from "@/lib/types";

export function ProjectReports({ project }: { project: Project }) {
    const activeSprint = project.sprints.find(s => s.status === 'Active');
    
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-semibold mb-4">Project Analytics</h2>
                <p className="text-muted-foreground">Real-time metrics to track sprint progress and forecast delivery.</p>
            </div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <BurndownChart sprint={activeSprint} />
                </div>
                <TimelinePredictionCard project={project} />
                <div className="lg:col-span-3">
                    <VelocityChart sprints={project.sprints} />
                </div>
            </div>
        </div>
    )
}
