'use server';

/**
 * @fileOverview A flow to convert HTML content to a DOCX file.
 *
 * - convertToDocx - A function that handles the HTML to DOCX conversion.
 * - ConvertToDocxInput - The input type for the convertToDocx function.
 * - ConvertToDocxOutput - The return type for the convertToDocx function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConvertToDocxInputSchema = z.object({
  htmlContent: z.string().describe('The HTML content to convert.'),
});
export type ConvertToDocxInput = z.infer<typeof ConvertToDocxInputSchema>;

const ConvertToDocxOutputSchema = z.object({
  docxBase64: z
    .string()
    .describe('The DOCX file content as a base64 encoded string.'),
});
export type ConvertToDocxOutput = z.infer<typeof ConvertToDocxOutputSchema>;

export async function convertToDocx(
  input: ConvertToDocxInput
): Promise<ConvertToDocxOutput> {
  return convertToDocxFlow(input);
}

const convertToDocxPrompt = ai.definePrompt({
  name: 'convertToDocxPrompt',
  input: {schema: ConvertToDocxInputSchema},
  output: {schema: ConvertToDocxOutputSchema},
  prompt: `You are a file conversion expert. Convert the following HTML content into a DOCX file format. The output must be a base64 encoded string representing the DOCX file.

HTML Content:
{{{htmlContent}}}`,
});

const convertToDocxFlow = ai.defineFlow(
  {
    name: 'convertToDocxFlow',
    inputSchema: ConvertToDocxInputSchema,
    outputSchema: ConvertToDocxOutputSchema,
  },
  async input => {
    const {output} = await convertToDocxPrompt(input);
    return output!;
  }
);
