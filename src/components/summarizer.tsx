
'use client';

import { useState } from 'react';
import type { SummarizeMeetingTranscriptOutput } from '@/ai/flows/summarize-meeting-transcript';
import { Bot, Loader2, Sparkles } from 'lucide-react';
import { SummarizerControls } from '@/components/summarizer-controls';
import { SummaryDisplay } from '@/components/summary-display';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { summarizeMeetingTranscript } from '@/ai/flows/summarize-meeting-transcript';
import { useToast } from '@/hooks/use-toast';

export function Summarizer() {
  const [transcript, setTranscript] = useState<string>('');
  const [summary, setSummary] = useState<SummarizeMeetingTranscriptOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSummarize = async () => {
    if (!transcript.trim()) {
      setError('Please provide a transcript.');
      return;
    }
    if (transcript.length < 50) {
        setError('Transcript must be at least 50 characters long.');
        return;
    }
    setError(null);
    setIsLoading(true);
    setSummary(null);

    try {
      const result = await summarizeMeetingTranscript({ transcript });
      setSummary(result);
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`An error occurred while generating the summary. Please try again. Details: ${errorMessage}`);
      toast({
        title: "Summarization Failed",
        description: "There was a problem connecting to the AI service. Please check your connection and try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false);
    }
  };

  const handleSampleTranscript = () => {
    setTranscript(sampleTranscript);
    setError(null);
  }
  
  const handleTranscriptUpdate = (newTranscript: string) => {
    setTranscript(currentTranscript => currentTranscript ? `${currentTranscript}\n${newTranscript}` : newTranscript);
  }

  return (
    <div className="flex flex-col min-h-screen bg-background font-body">
      <header className="sticky top-0 z-10 flex items-center h-16 px-4 md:px-8 border-b bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Bot className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold text-foreground font-headline">
            Gemini Summarizer
          </h1>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Meeting Transcript</CardTitle>
              <CardDescription>Record, upload, or paste your meeting transcript below to get a summary.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <SummarizerControls 
                onSampleTranscript={handleSampleTranscript}
                onTranscriptUpdate={handleTranscriptUpdate}
                isRecording={isRecording}
                setIsRecording={setIsRecording}
              />
              <div className="grid w-full gap-2">
                <Label htmlFor="transcript">Transcript</Label>
                <Textarea
                  id="transcript"
                  placeholder="Paste your transcript here, or use the recording feature."
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  className="h-64 lg:h-96"
                  disabled={isLoading || isRecording}
                />
              </div>
              <Button onClick={handleSummarize} disabled={isLoading || !transcript || isRecording} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Summarizing...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Summarize with AI
                  </>
                )}
              </Button>
               {error && <p className="text-sm font-medium text-destructive">{error}</p>}
            </CardContent>
          </Card>
          
          <div className="summary-print-area">
            <SummaryDisplay 
              summary={summary}
              isLoading={isLoading}
            />
          </div>
        </div>
      </main>
      <footer className="py-4 mt-8 text-center text-muted-foreground text-sm print:hidden">
        Powered by Google Gemini & Firebase.
      </footer>
    </div>
  )
}

const sampleTranscript = `John: "Alright team, let's kick off the Q3 marketing review. Sarah, how did the 'Summer Splash' campaign perform?"

Sarah: "Great news, John. The campaign exceeded all our targets. We saw a 30% increase in engagement and a 15% lift in conversions compared to last quarter."

Mark: "That's fantastic. What about the budget? Did we stay within our allocation?"

Sarah: "Mostly. We had a slight overage of 5% on social media ads, but the ROI justifies it. I'm proposing we reallocate 15% of the Q4 budget from print to digital to capitalize on this momentum."

John: "That makes sense. Mark, can you run the numbers and see how that impacts our overall budget?"

Mark: "I'll get on it. I should have a projection by end of day tomorrow. One thing to consider is the pending finance approval for the new analytics software. That's still up in the air."

John: "Good point. Let's make a decision on the budget reallocation pending Mark's analysis. So, we'll tentatively approve the ad spend increase. Sarah, can you prepare a draft of the revised Q4 budget?"

Sarah: "Will do. I'll have it ready for review by this Friday."

John: "Excellent. Any other business? No? Okay, great meeting everyone."
`;
