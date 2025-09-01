import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-meeting-transcript.ts';
import '@/ai/flows/transcribe-audio.ts';
