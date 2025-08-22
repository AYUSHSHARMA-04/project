"use client";

import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card";
import { AlertCircle, ShieldCheck } from "lucide-react";

type Risk = {
  sectionId: string;
  severity: "high" | "medium" | "low";
  note: string;
  suggestion: string;
};

interface RiskAnalysisProps {
  risks: Risk[];
  findings: string[];
}

const severityMap: Record<Risk["severity"], { variant: "destructive" | "secondary" | "outline", label: string }> = {
  high: { variant: "destructive", label: "High" },
  medium: { variant: "secondary", label: "Medium" },
  low: { variant: "outline", label: "Low" },
};

export function RiskAnalysis({ risks, findings }: RiskAnalysisProps) {
  if (!risks || risks.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="h-6 w-6 text-green-600" />
                    <span>Clause Risk Analysis</span>
                </CardTitle>
                <CardDescription>
                    No significant risks were identified in the generated contract.
                </CardDescription>
            </CardHeader>
        </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-6 w-6 text-destructive" />
            <span>Clause Risk Analysis</span>
        </CardTitle>
        <CardDescription>
          The AI has identified potential risks, conflicts, or inconsistencies.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {risks.map((risk, index) => (
            <AccordionItem value={`item-${index}`} key={index}>
              <AccordionTrigger>
                <div className="flex items-center gap-4 text-left">
                  <Badge variant={severityMap[risk.severity].variant}>
                    {severityMap[risk.severity].label}
                  </Badge>
                  <span className="font-medium">{risk.sectionId}</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-2">
                <div>
                    <h4 className="font-semibold text-sm mb-1">Note:</h4>
                    <p className="text-sm text-muted-foreground">{risk.note}</p>
                </div>
                <div>
                    <h4 className="font-semibold text-sm mb-1">Suggestion:</h4>
                    <p className="text-sm text-muted-foreground font-code bg-muted p-2 rounded-md">{risk.suggestion}</p>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
