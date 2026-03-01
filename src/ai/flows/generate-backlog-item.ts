'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating backlog item details
 * (summary, priority, story points) from a raw task description.
 *
 * - generateBacklogItemDetails - A function that handles the AI generation process.
 * - GenerateBacklogItemInput - The input type for the generateBacklogItemDetails function.
 * - GenerateBacklogItemOutput - The return type for the generateBacklogItemDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBacklogItemInputSchema = z.object({
  description: z.string().describe('A raw description of the task or requirement.'),
  projectContext: z.string().optional().describe('Optional context about the project to improve estimation accuracy.'),
});
export type GenerateBacklogItemInput = z.infer<typeof GenerateBacklogItemInputSchema>;

const GenerateBacklogItemOutputSchema = z.object({
  summary: z.string().describe('A concise, professional summary of the task.'),
  priority: z.enum(['High', 'Medium', 'Low']).describe('The recommended priority level.'),
  storyPoints: z.number().int().positive().describe('The estimated story points (Fibonacci-like: 1, 2, 3, 5, 8, 13).'),
});
export type GenerateBacklogItemOutput = z.infer<typeof GenerateBacklogItemOutputSchema>;

export async function generateBacklogItemDetails(
  input: GenerateBacklogItemInput
): Promise<GenerateBacklogItemOutput> {
  return generateBacklogItemFlow(input);
}

const generateBacklogItemPrompt = ai.definePrompt({
  name: 'generateBacklogItemPrompt',
  input: {schema: GenerateBacklogItemInputSchema},
  output: {schema: GenerateBacklogItemOutputSchema},
  prompt: `You are an expert Scrum Product Owner and Technical Lead. 
Your goal is to take a raw task description and turn it into a well-defined backlog item.

Task Description: "{{{description}}}"
{{#if projectContext}}Project Context: "{{{projectContext}}}"{{/if}}

Based on this description:
1. Create a professional, action-oriented 'summary' (e.g., "Implement user login" instead of "login page").
2. Determine a 'priority' (High, Medium, Low) based on the perceived importance.
3. Estimate 'story points' using the Fibonacci scale (1, 2, 3, 5, 8, 13). Consider complexity, uncertainty, and effort.

Ensure the output is helpful and follows Scrum best practices.`,
});

const generateBacklogItemFlow = ai.defineFlow(
  {
    name: 'generateBacklogItemFlow',
    inputSchema: GenerateBacklogItemInputSchema,
    outputSchema: GenerateBacklogItemOutputSchema,
  },
  async input => {
    const {output} = await generateBacklogItemPrompt(input);
    if (!output) {
      throw new Error('Failed to generate backlog item details.');
    }
    return output;
  }
);
