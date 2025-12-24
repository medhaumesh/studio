import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, Puzzle } from "lucide-react";

interface AnalysisResultsCardProps {
  understandingLevel: string;
  knowledgeGaps: string;
}

export function AnalysisResultsCard({ understandingLevel, knowledgeGaps }: AnalysisResultsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Cognitive Analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 text-base">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 mt-1">
            <BrainCircuit className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Understanding Level</h3>
            <p className="text-muted-foreground">{understandingLevel}</p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 mt-1">
            <Puzzle className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Identified Knowledge Gaps</h3>
            <p className="text-muted-foreground whitespace-pre-wrap">{knowledgeGaps}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
