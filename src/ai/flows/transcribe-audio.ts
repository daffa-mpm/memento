'use server';
/**
 * @fileOverview A flow for transcribing audio using Google's Speech-to-Text.
 *
 * - transcribeAudio - A function that handles the audio transcription process.
 * - TranscribeAudioInput - The input type for the transcribeAudio function.
 * - TranscribeAudioOutput - The return type for the transcribeAudio function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import ffmpeg from 'fluent-ffmpeg';
import { Readable } from 'stream';

const TranscribeAudioInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "A chunk of audio as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type TranscribeAudioInput = z.infer<typeof TranscribeAudioInputSchema>;

const TranscribeAudioOutputSchema = z.object({
  transcript: z.string().describe('The transcribed text from the audio.'),
});
export type TranscribeAudioOutput = z.infer<typeof TranscribeAudioOutputSchema>;

export async function transcribeAudio(input: TranscribeAudioInput): Promise<TranscribeAudioOutput> {
  return transcribeAudioFlow(input);
}

// Gemini needs a specific audio format, so we convert it.
async function convertAudioToFlac(audioDataUri: string): Promise<string> {
  const base64Data = audioDataUri.split(',')[1];
  const audioBuffer = Buffer.from(base64Data, 'base64');
  const audioStream = new Readable();
  audioStream.push(audioBuffer);
  audioStream.push(null);

  return new Promise((resolve, reject) => {
    const chunks: any[] = [];
    ffmpeg(audioStream)
      .toFormat('flac')
      .on('error', (err) => {
        reject(new Error(`Error converting audio to flac: ${err.message}`));
      })
      .on('end', () => {
        const flacBuffer = Buffer.concat(chunks);
        resolve(`data:audio/flac;base64,${flacBuffer.toString('base64')}`);
      })
      .pipe()
      .on('data', (chunk) => {
        chunks.push(chunk);
      });
  });
}

const transcribeAudioFlow = ai.defineFlow(
  {
    name: 'transcribeAudioFlow',
    inputSchema: TranscribeAudioInputSchema,
    outputSchema: TranscribeAudioOutputSchema,
  },
  async ({ audioDataUri }) => {
    try {
      const flacAudioUri = await convertAudioToFlac(audioDataUri);

      const { text } = await ai.generate({
        model: 'googleai/gemini-2.5-flash',
        prompt: [{ media: { url: flacAudioUri, contentType: 'audio/flac' } }, { text: 'Transcribe this audio.' }],
      });

      return { transcript: text };
    } catch (e) {
      console.error("Transcription failed", e);
      // Let's return an empty transcript to avoid breaking the UI.
      // The caller should handle the error toast.
      return { transcript: '' };
    }
  }
);
