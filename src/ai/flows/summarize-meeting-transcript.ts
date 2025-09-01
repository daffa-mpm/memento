// Summarize meeting transcript flow.
'use server';
/**
 * @fileOverview Summarizes a meeting transcript using the Gemini API.
 *
 * - summarizeMeetingTranscript - A function that handles the meeting transcript summarization process.
 * - SummarizeMeetingTranscriptInput - The input type for the summarizeMeetingTranscript function.
 * - SummarizeMeetingTranscriptOutput - The return type for the summarizeMeetingTranscript function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeMeetingTranscriptInputSchema = z.object({
  transcript: z
    .string()
    .describe('The transcript of the meeting to be summarized.'),
});
export type SummarizeMeetingTranscriptInput = z.infer<typeof SummarizeMeetingTranscriptInputSchema>;

const SummarizeMeetingTranscriptOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the meeting.'),
  key_points: z.array(z.string()).describe('The key points discussed during the meeting.'),
  decisions: z.array(z.string()).describe('The decisions made during the meeting.'),
  action_items: z
    .array(
      z.object({
        owner: z.string().describe('The person responsible for the action item.'),
        task: z.string().describe('The description of the action item.'),
        due: z.string().describe('The due date for the action item.'),
      })
    )
    .describe('The action items assigned during the meeting.'),
  unresolved: z.array(z.string()).describe('The unresolved issues from the meeting.'),
});
export type SummarizeMeetingTranscriptOutput = z.infer<typeof SummarizeMeetingTranscriptOutputSchema>;

export async function summarizeMeetingTranscript(input: SummarizeMeetingTranscriptInput): Promise<SummarizeMeetingTranscriptOutput> {
  return summarizeMeetingTranscriptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeMeetingTranscriptPrompt',
  input: {schema: SummarizeMeetingTranscriptInputSchema},
  output: {schema: SummarizeMeetingTranscriptOutputSchema},
  prompt: `You are an AI assistant that summarizes meeting transcripts.

  Given the following transcript, please provide a structured summary including key points, decisions, action items, and unresolved issues.

  Transcript:
  {{transcript}}

  Format your response as a JSON object with the following fields:
  - summary: A concise summary of the meeting.
  - key_points: A list of the key points discussed during the meeting.
  - decisions: A list of the decisions made during the meeting.
  - action_items: A list of action items assigned during the meeting, each with an owner, task, and due date.
  - unresolved: A list of unresolved issues from the meeting.

  Make sure the JSON is valid and parsable.
  Here is an example of how it should look like:
  {
    "summary": "The team discussed Q3 marketing results...",
    "key_points": ["Q3 campaign exceeded targets", "Reallocate 15% budget"],
    "decisions": ["Approve ad spend"],
    "action_items": [
      {"owner": "Sarah", "task": "Prepare budget draft", "due": "Friday"}
    ],
    "unresolved": ["Finance approval pending"]
  }
  `,
});

const summarizeMeetingTranscriptFlow = ai.defineFlow(
  {
    name: 'summarizeMeetingTranscriptFlow',
    inputSchema: SummarizeMeetingTranscriptInputSchema,
    outputSchema: SummarizeMeetingTranscriptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
