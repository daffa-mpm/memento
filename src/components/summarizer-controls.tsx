
'use client';
import { Button } from '@/components/ui/button';
import { Mic, Upload } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from "@/hooks/use-toast";

type SummarizerControlsProps = {
    onSampleTranscript: () => void;
};

export function SummarizerControls({ onSampleTranscript }: SummarizerControlsProps) {
  const { toast } = useToast();

  const showSimulatedToast = (feature: string) => {
    toast({
        title: `${feature} is simulated`,
        description: "This will load a sample transcript for demonstration purposes.",
    });
    onSampleTranscript();
  };
  
  return (
      <TooltipProvider>
          <div className="flex flex-wrap items-center gap-2">
              <Tooltip>
                  <TooltipTrigger asChild>
                      <Button variant="outline" onClick={() => showSimulatedToast('Recording')}>
                          <Mic className="mr-2 h-4 w-4" />
                          Record
                      </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                      <p>Recording is simulated. This will load a sample transcript.</p>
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
