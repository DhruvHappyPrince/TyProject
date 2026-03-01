
"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { Sprint } from "@/lib/types"

const chartConfig = {
  velocity: {
    label: "Story Points",
    color: "hsl(var(--chart-1))",
  },
}

interface VelocityChartProps {
  sprints: Sprint[];
}

export function VelocityChart({ sprints }: VelocityChartProps) {
  // Filter for completed or active sprints to show historical performance
  const data = sprints
    .filter(s => s.status !== 'Planned')
    .map(s => ({
        name: s.name.split('-')[0].trim(), // Shorten name for display
        velocity: s.issues
            .filter(i => i.status === 'Done')
            .reduce((sum, i) => sum + (i.storyPoints || 0), 0)
    }));

  const averageVelocity = data.length > 0 
    ? (data.reduce((sum, d) => sum + d.velocity, 0) / data.length).toFixed(1)
    : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Team Velocity</CardTitle>
        <CardDescription>
            {data.length > 0 
                ? `Average story points completed per sprint: ${averageVelocity}`
                : "Run a sprint to start tracking velocity."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <BarChart accessibilityLayer data={data} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                dataKey="name"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                />
                <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                />
                <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dashed" />}
                />
                <Bar dataKey="velocity" fill="var(--color-velocity)" radius={4} />
            </BarChart>
            </ChartContainer>
        ) : (
            <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-lg bg-muted/5">
                <p className="text-sm text-muted-foreground italic">No historical sprint data available yet.</p>
            </div>
        )}
      </CardContent>
    </Card>
  )
}
