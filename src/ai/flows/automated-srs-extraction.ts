'use server';
/**
 * @fileOverview This file defines a Genkit flow for extracting key project details
 * from a Software Requirement Specification (SRS) document using AI.
 *
 * - extractProjectDetailsFromSRS - A function that handles the SRS parsing process.
 * - AutomatedSRSExtractionInput - The input type for the extractProjectDetailsFromSRS function.
 * - AutomatedSRSExtractionOutput - The return type for the extractProjectDetailsFromSRS function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutomatedSRSExtractionInputSchema = z.object({
  srsDataUri: z
    .string()
    .describe(
      "A Software Requirement Specification (SRS) document, as a data URI that must include a MIME type (e.g., 'application/pdf') and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  projectName: z.string().optional().describe('The name of the project, if already known.'),
});
export type AutomatedSRSExtractionInput = z.infer<typeof AutomatedSRSExtractionInputSchema>;

const AutomatedSRSExtractionOutputSchema = z.object({
  projectName: z.string().describe('The identified name of the project.'),
  description: z.string().describe('A high-level description of the project extracted from the SRS.'),
  keyFeatures: z
    .array(z.string())
    .describe('A list of key features or functionalities identified in the SRS.'),
  initialTasks: z
    .array(z.string())
    .describe('A list of initial tasks or modules to be developed, based on the SRS.'),
  initialTimelineEstimate: z
    .string()
    .describe('An estimated initial timeline for the project, if mentioned or inferable from the SRS.'),
  assumptions: z.array(z.string()).optional().describe('Any key assumptions made in the SRS.'),
  constraints: z.array(z.string()).optional().describe('Any identified constraints or limitations.'),
});
export type AutomatedSRSExtractionOutput = z.infer<typeof AutomatedSRSExtractionOutputSchema>;

export async function extractProjectDetailsFromSRS(
  input: AutomatedSRSExtractionInput
): Promise<AutomatedSRSExtractionOutput> {
  return automatedSRSExtractionFlow(input);
}

const srsExtractionPrompt = ai.definePrompt({
  name: 'srsExtractionPrompt',
  input: {schema: AutomatedSRSExtractionInputSchema},
  output: {schema: AutomatedSRSExtractionOutputSchema},
  prompt: `You are an expert in project management and Software Requirement Specification (SRS) analysis.
Your task is to carefully analyze the provided SRS document and extract key project details.

Here is the SRS document to analyze:
Document: {{media url=srsDataUri}}

If a project name is already known, it is: {{{projectName}}}

Carefully read the document and extract the following information:
1.  **Project Name**: Identify the official name of the project.
2.  **Description**: Provide a concise, high-level overview of the project.
3.  **Key Features**: List the main features or functionalities described.
4.  **Initial Tasks**: Break down the project into initial, high-level tasks or modules.
5.  **Initial Timeline Estimate**: Look for any mentioned timelines, phases, or overall duration estimates.
6.  **Assumptions (Optional)**: List any assumptions mentioned in the document.
7.  **Constraints (Optional)**: List any constraints or limitations mentioned.

Ensure the extracted information is accurate and directly sourced from the document.
If any information is not explicitly available in the SRS, provide an empty string or an empty array for that field.`,
});

const automatedSRSExtractionFlow = ai.defineFlow(
  {
    name: 'automatedSRSExtractionFlow',
    inputSchema: AutomatedSRSExtractionInputSchema,
    outputSchema: AutomatedSRSExtractionOutputSchema,
  },
  async input => {
    const {output} = await srsExtractionPrompt(input);
    if (!output) {
      throw new Error('Failed to extract project details from SRS.');
    }
    return output;
  }
);
