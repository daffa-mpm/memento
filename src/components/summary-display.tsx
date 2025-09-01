
import type { SummarizeMeetingTranscriptOutput } from '@/ai/flows/summarize-meeting-transcript';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, CheckSquare, Download, FileText, Lightbulb, ListChecks } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type SummaryDisplayProps = {
  summary: SummarizeMeetingTranscriptOutput | null;
  isLoading: boolean;
};

export function SummaryDisplay({ summary, isLoading }: SummaryDisplayProps) {
  
  const handlePrint = () => {
    window.print();
  };
  
  if (isLoading) {
    return <SummarySkeleton />;
  }

  if (!summary) {
    return (
      <Card className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
        <CardContent className="p-6">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">Your summary will appear here</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Provide a transcript and click "Summarize with AI" to get started.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center print:hidden">
        <h2 className="text-2xl font-bold font-headline">Summary</h2>
        <Button variant="outline" size="sm" onClick={handlePrint}>
          <Download className="mr-2 h-4 w-4" />
          Export PDF
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <FileText />
            <span>Meeting Overview</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-foreground">{summary.summary}</p>
          
          {summary.key_points.length > 0 && <Separator />}
          {summary.key_points.length > 0 && (
            <Section title="Key Points" icon={<Lightbulb className="text-chart-4" />}>
              <ul className="space-y-2 list-disc list-inside">
                {summary.key_points.map((point, i) => <li key={i}>{point}</li>)}
              </ul>
            </Section>
          )}
          
          {summary.decisions.length > 0 && <Separator />}
          {summary.decisions.length > 0 && (
            <Section title="Decisions" icon={<CheckSquare className="text-chart-2" />}>
              <ul className="space-y-2 list-disc list-inside">
                {summary.decisions.map((decision, i) => <li key={i}>{decision}</li>)}
              </ul>
            </Section>
          )}

          {summary.action_items.length > 0 && <Separator />}
          {summary.action_items.length > 0 && (
            <Section title="Action Items" icon={<ListChecks className="text-chart-1" />}>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Owner</TableHead>
                      <TableHead>Task</TableHead>
                      <TableHead>Due Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.action_items.map((item, i) => (
                      <TableRow key={i}>
                        <TableCell><Badge variant="secondary">{item.owner}</Badge></TableCell>
                        <TableCell>{item.task}</TableCell>
                        <TableCell>{item.due}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Section>
          )}

          {summary.unresolved.length > 0 && <Separator />}
          {summary.unresolved.length > 0 && (
            <Section title="Unresolved Issues" icon={<AlertCircle className="text-destructive" />}>
              <ul className="space-y-2 list-disc list-inside">
                {summary.unresolved.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </Section>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Section({ title, icon, children }: { title: string, icon: React.ReactNode, children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-lg font-semibold flex items-center gap-3 mb-3">
        {icon}
        <span>{title}</span>
      </h3>
      <div className="text-foreground/90 pl-2">{children}</div>
    </div>
  );
}

function SummarySkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-1/2" />
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
        </div>
        <Separator />
        <div className="space-y-2">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <Separator />
         <div className="space-y-2">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </CardContent>
    </Card>
  )
}
