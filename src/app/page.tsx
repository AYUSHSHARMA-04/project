"use client";

import { useState } from "react";
import type { z } from "zod";
import { FileText, Loader2, Wand2 } from "lucide-react";

import { AppHeader } from "@/components/app/Header";
import { InputForm, type FormValues } from "@/components/app/InputForm";
import { ContractPreview } from "@/components/app/ContractPreview";
import { RiskAnalysis } from "@/components/app/RiskAnalysis";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

import { generateContract } from "./actions";
import type { AnalyzeClauseRiskOutput } from "@/ai/flows/clause-risk-analyzer";
import type { MergeCharterPartyContractOutput } from "@/ai/flows/merge-charter-party-contract";

type GenerationOutput = MergeCharterPartyContractOutput & AnalyzeClauseRiskOutput;

export default function Home() {
  const [output, setOutput] = useState<GenerationOutput | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async (data: FormValues) => {
    setIsGenerating(true);
    setOutput(null);
    try {
      const result = await generateContract(data);
      if (!result) {
        throw new Error("The AI failed to generate a response. Please try again.");
      }
      setOutput(result);
      toast({
        title: "Contract Generated",
        description: "The contract has been successfully merged and analyzed.",
      });
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: errorMessage,
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  return (
    <div className="flex flex-col h-full bg-background">
      <AppHeader />
      <main className="flex-1 overflow-hidden">
        <div className="grid md:grid-cols-2 h-full">
          <div className="relative h-full overflow-y-auto p-4 md:p-6 lg:p-8">
            <InputForm onSubmit={handleGenerate} isGenerating={isGenerating} />
          </div>
          <div className="h-full overflow-y-auto bg-white/50 dark:bg-black/10 p-4 md:p-6 lg:p-8 border-l">
            <div className="flex flex-col gap-8 max-w-4xl mx-auto">
              {isGenerating ? (
                <LoadingState />
              ) : output ? (
                <>
                  <ContractPreview htmlContent={output.mergedContract} warnings={output.warnings} />
                  <RiskAnalysis risks={output.risks} findings={output.consistencyFindings} />
                </>
              ) : (
                <InitialState />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

const InitialState = () => (
  <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center p-8 rounded-lg border-2 border-dashed">
    <div className="p-4 bg-primary/10 rounded-full mb-4">
      <FileText className="w-10 h-10 text-primary" />
    </div>
    <h2 className="text-xl font-semibold text-primary/90">Your Contract Appears Here</h2>
    <p className="text-muted-foreground mt-2 max-w-sm">
      Fill in the details on the left and click "Generate Contract" to see the AI-powered magic happen.
    </p>
  </div>
);

const LoadingState = () => (
  <div className="space-y-8">
    <div>
      <Skeleton className="h-8 w-1/3 mb-4" />
      <div className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
    <div>
      <Skeleton className="h-8 w-1/2 mb-4" />
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  </div>
);
