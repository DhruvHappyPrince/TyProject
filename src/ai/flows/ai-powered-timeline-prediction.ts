'use server';
/**
 * @fileOverview This file implements a Genkit flow for predicting project timelines.
 * As a Manager, I want the system to predict if a project is on track to complete on time,
 * considering current progress, task timelines, and new client requests, so I can proactively
 * identify potential delays and make informed decisions about extensions or resource adjustments.
 *
 * - predictProjectTimeline - A function that handles the project timeline prediction process.
 * - AIPoweredTimelinePredictionInput - The input type for the predictProjectTimeline function.
 * - AIPoweredTimelinePredictionOutput - The return type for the predictProjectTimeline function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIPoweredTimelinePredictionInputSchema = z.object({
  projectName: z.string().describe('The name of the project.'),
  currentProgressSummary: z.string().describe('A summary of the project\'s current status and completed work.'),
  initialDeadline: z.string().datetime().describe('The original project deadline in ISO 8601 format (e.g., "2024-12-31T23:59:59Z").'),
  remainingTasks: z.array(z.object({
    name: z.string().describe('The name of the remaining task.'),
    estimatedDurationDays: z.number().positive().describe('The estimated duration of the task in days.'),
  })).describe('A list of remaining tasks with their estimated durations.'),
  newClientRequests: z.array(z.object({
    description: z.string().describe('A description of the new client request.'),
    estimatedImpactDays: z.number().positive().optional().describe('Optional: Estimated impact of this request on the project timeline in days. If not provided, the AI should estimate.'),
  })).describe('A list of new client requests that might impact the project timeline.'),
});
export type AIPoweredTimelinePredictionInput = z.infer<typeof AIPoweredTimelinePredictionInputSchema>;

const AIPoweredTimelinePredictionOutputSchema = z.object({
  isProjectOnTrack: z.boolean().describe('True if the project is predicted to complete on or before the initial deadline, false otherwise.'),
  predictedCompletionDate: z.string().describe('The calculated predicted completion date in "YYYY-MM-DD" format.'),
  estimatedDelayDays: z.number().optional().describe('The number of days the project is estimated to be delayed, if any. Only present if isProjectOnTrack is false and the delay is greater than 0.'),
  reasoning: z.string().describe('A detailed explanation of the prediction, considering factors like current progress, remaining work, and new client requests.'),
  suggestedActions: z.array(z.string()).describe('A list of actionable recommendations for the manager (e.g., "Request a 5-day extension from the client", "Reallocate resources to critical path tasks", "Prioritize client requests").'),
  impactSummaryOfNewRequests: z.string().describe('A summary of how the new client requests specifically impact the project timeline and scope.'),
});
export type AIPoweredTimelinePredictionOutput = z.infer<typeof AIPoweredTimelinePredictionOutputSchema>;

export async function predictProjectTimeline(input: AIPoweredTimelinePredictionInput): Promise<AIPoweredTimelinePredictionOutput> {
  return aiPoweredTimelinePredictionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiPoweredTimelinePredictionPrompt',
  input: {schema: AIPoweredTimelinePredictionInputSchema},
  output: {schema: AIPoweredTimelinePredictionOutputSchema},
  prompt: `You are an expert Project Manager AI. Your task is to analyze project data and predict if the project "{{projectName}}" is on track to meet its initial deadline. You must provide a clear prediction, a predicted completion date, and actionable suggestions.

Here is the project information:

Project Name: "{{projectName}}"
Initial Deadline: "{{initialDeadline}}"
Current Progress Summary: "{{currentProgressSummary}}"

Remaining Tasks:
{{#if remainingTasks.length}}
{{#each remainingTasks}}
- Task: {{this.name}}, Estimated Duration: {{this.estimatedDurationDays}} days
{{/each}}
{{else}}
No remaining tasks specified.
{{/if}}

New Client Requests:
{{#if newClientRequests.length}}
{{#each newClientRequests}}
- Request: {{this.description}}
  {{#if this.estimatedImpactDays}}
  Estimated Impact: {{this.estimatedImpactDays}} days
  {{else}}
  Estimated Impact: Not provided, you must estimate the impact in days based on the request description.
  {{/if}}
{{/each}}
{{else}}
No new client requests.
{{/if}}

Based on the provided information, perform the following steps:
1. Accurately calculate the total estimated remaining work in days, considering all 'remainingTasks'.
2. For each 'newClientRequests', if 'estimatedImpactDays' is not provided, estimate its impact in days based on the 'description'. Then, sum up the total impact of all new client requests.
3. Add the total estimated remaining work (from step 1) and the total estimated impact from new client requests (from step 2) to determine the grand total remaining work.
4. Calculate the number of days from today until the 'initialDeadline'. Assume the current date for calculation purposes is the day the prompt is being processed.
5. Compare the grand total remaining work with the available days until the 'initialDeadline' to determine if the project 'isProjectOnTrack'.
6. Calculate the 'predictedCompletionDate' and 'estimatedDelayDays' if applicable (only include 'estimatedDelayDays' if it's greater than 0).
7. Provide a detailed 'reasoning' for your prediction, explaining how you arrived at the conclusion, including the impact of new client requests on the timeline.
8. Suggest 'suggestedActions' that the manager can take to address potential delays or manage the project effectively.

Ensure the output strictly adheres to the JSON schema provided, especially for boolean types, date formats, and array structures. The predictedCompletionDate should be in 'YYYY-MM-DD' format. If estimatedDelayDays is 0 or less, omit the field from the output.`,
});

const aiPoweredTimelinePredictionFlow = ai.defineFlow(
  {
    name: 'aiPoweredTimelinePredictionFlow',
    inputSchema: AIPoweredTimelinePredictionInputSchema,
    outputSchema: AIPoweredTimelinePredictionOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
