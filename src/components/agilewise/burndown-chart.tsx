
"use client"

import { TrendingUp, Activity } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import { differenceInDays, parseISO, format } from 'date-fns';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
  ideal: {
    label: "Ideal",
    color: "hsl(var(--chart-1))",
  },
  actual: {
    label: "Actual",
    color: "hsl(var(--chart-2))",
  },
}

interface BurndownChartProps {
  sprint?: Sprint;
}

export function BurndownChart({ sprint }: BurndownChartProps) {
  if (!sprint) {
    return (
      <Card className="flex flex-col items-center justify-center h-[450px] border-2 border-dashed">
        <Activity className="h-10 w-10 text-muted-foreground mb-4" />
        <p className="text-muted-foreground font-medium">No Active Sprint</p>
        <p className="text-xs text-muted-foreground mt-1">Activate a sprint to see burndown data.</p>
      </Card>
    );
  }

  const sprintStart = parseISO(sprint.startDate);
  const sprintEnd = parseISO(sprint.endDate);
  const totalDays = Math.max(1, differenceInDays(sprintEnd, sprintStart) + 1);
  const today = new Date();
  const currentDayIndex = Math.max(0, differenceInDays(today, sprintStart));

  const totalPoints = sprint.issues.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
  const completedPoints = sprint.issues
    .filter(i => i.status === 'Done')
    .reduce((sum, i) => sum + (i.storyPoints || 0), 0);

  // Generate dynamic daily data based on actual sprint duration
  const chartData = Array.from({ length: totalDays }, (_, i) => {
    const day = i + 1;
    const ideal = totalPoints - (totalPoints / (totalDays - 1 || 1)) * i;
    
    // Simulate actual burn trend: it tracks up to current day
    let actual: number | null = null;
    if (i <= currentDayIndex) {
        // For demonstration, we simulate a realistic progress curve ending at current completion
        const progressFactor = Math.min(1, i / (currentDayIndex || 1));
        const estimatedCurrentPoints = totalPoints - (completedPoints * progressFactor);
        actual = Math.max(0, Math.round(estimatedCurrentPoints));
    }

    return {
      day: `D${day}`,
      ideal: Math.max(0, Math.round(ideal)),
      actual: actual !== null ? actual : null,
    };
  });

  const lastActual = chartData[Math.min(currentDayIndex, totalDays - 1)].actual;
  const currentIdeal = chartData[Math.min(currentDayIndex, totalDays - 1)].ideal;
  const isBehind = lastActual !== null && lastActual > currentIdeal;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{sprint.name} Burndown</CardTitle>
        <CardDescription>
          Sprint Timeline: {format(sprintStart, 'MMM d')} - {format(sprintEnd, 'MMM d, yyyy')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <LineChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
              top: 12,
              bottom: 12,
            }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Line
              dataKey="ideal"
              type="monotone"
              stroke="var(--color-ideal)"
              strokeWidth={2}
              dot={false}
              strokeDasharray="5 5"
            />
            <Line
              dataKey="actual"
              type="monotone"
              stroke="var(--color-actual)"
              strokeWidth={2}
              dot={{
                fill: "var(--color-actual)",
              }}
              activeDot={{
                r: 6,
              }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter>
        <div className="flex w-full items-start gap-2 text-sm">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 font-medium leading-none">
              {isBehind ? "Team is slightly behind ideal pace" : "Team is on or ahead of schedule"} 
              <TrendingUp className={`h-4 w-4 ${isBehind ? 'text-accent' : 'text-green-500'}`} />
            </div>
            <div className="flex items-center gap-2 leading-none text-muted-foreground">
              {completedPoints} of {totalPoints} story points completed across {totalDays} days
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}
