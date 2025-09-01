
'use client';
import { Button } from '@/components/ui/button';
import { Mic, StopCircle, Upload } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from "@/hooks/use-toast";
import { useState, useRef } from 'react';
import { transcribeAudio } from '@/ai/flows/transcribe-audio';

type SummarizerControlsProps = {
    onSampleTranscript: () => void;
    onTranscriptUpdate: (newTranscript: string) => void;
    isRecording: boolean;
    setIsRecording: (isRecording: boolean) => void;
};

export function SummarizerControls({ onSampleTranscript, onTranscriptUpdate, isRecording, setIsRecording }: SummarizerControlsProps) {
  const { toast } = useToast();
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const showSimulatedToast = (feature: string) => {
    toast({
        title: `${feature} is simulated`,
        description: "This will load a sample transcript for demonstration purposes.",
    });
    onSampleTranscript();
  };
  
  const handleStartRecording = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        mediaRecorderRef.current.ondataavailable = (event) => {
            audioChunksRef.current.push(event.data);
        };
        mediaRecorderRef.current.onstop = async () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.readAsDataURL(audioBlob);
            reader.onloadend = async () => {
                const base64Audio = reader.result as string;
                try {
                    const result = await transcribeAudio({ audioDataUri: base64Audio });
                    if (result.transcript) {
                        onTranscriptUpdate(result.transcript);
                        toast({
                            title: "Transcription Complete",
                            description: "Your audio has been transcribed.",
                        });
                    } else {
                        throw new Error("Transcription returned empty.");
                    }
                } catch (e) {
                    console.error(e);
                    toast({
                        title: "Transcription Failed",
                        description: "Could not transcribe the audio. Please try again.",
                        variant: "destructive",
                    });
                } finally {
                    audioChunksRef.current = [];
                }
            };
        };
        mediaRecorderRef.current.start();
        setIsRecording(true);
        toast({ title: "Recording started..." });
    } catch (error) {
        console.error("Error starting recording:", error);
        toast({
            title: "Recording Error",
            description: "Could not start recording. Please ensure you have given microphone permissions.",
            variant: "destructive",
        });
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
        // Get the stream and stop all tracks to turn off the mic indicator
        const stream = mediaRecorderRef.current.stream;
        stream.getTracks().forEach(track => track.stop());

        setIsRecording(false);
        toast({ title: "Recording stopped, transcribing..." });
    }
  };

  return (
      <TooltipProvider>
          <div className="flex flex-wrap items-center gap-2">
              <Tooltip>
                  <TooltipTrigger asChild>
                      <Button variant="outline" onClick={isRecording ? handleStopRecording : handleStartRecording}>
                          {isRecording ? (
                            <>
                              <StopCircle className="mr-2 h-4 w-4 text-red-500" />
                              Stop Recording
                            </>
                          ) : (
                            <>
                              <Mic className="mr-2 h-4 w-4" />
                              Record
                            </>
                          )}
                      </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                      <p>{isRecording ? 'Stop the recording' : 'Start recording from your microphone'}</p>
                  </TooltipContent>
              </Tooltip>
              <Tooltip>
                  <TooltipTrigger asChild>
                      <Button variant="outline" onClick={() => showSimulatedToast('Audio Upload')}>
                          <Upload className="mr-2 h-4 w-4" />
                          Upload Audio
                      </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                      <p>Uploading is simulated. This will load a sample transcript.</p>
                  </TooltipContent>
              </Tooltip>
              <Button variant="link" className="p-0 h-auto" onClick={onSampleTranscript}>
                Use sample transcript
              </Button>
          </div>
      </TooltipProvider>
  )
}
