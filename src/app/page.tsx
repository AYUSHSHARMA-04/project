"use client";

import { useState } from "react";
import type { z } from "zod";
import { FileText, Loader2, Wand2, Download, Mail, Sidebar } from "lucide-react";

import { AppHeader } from "@/components/app/Header";
import { InputForm, type FormValues } from "@/components/app/InputForm";
import { ContractPreview } from "@/components/app/ContractPreview";
import { RiskAnalysis } from "@/components/app/RiskAnalysis";
import { AIRecommendations } from "@/components/app/AIRecommendations";
import { RedlineView } from "@/components/app/RedlineView";
import { SidebarNavigator } from "@/components/app/SidebarNavigator";
import { DarkModeToggle } from "@/components/app/DarkModeToggle";
import { CollaborativeEditor } from "@/components/app/CollaborativeEditor";
import { VesselLookup } from "@/components/app/VesselLookup";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

import { generateContract, downloadDocx, sendEmail } from "./actions";
import type { AnalyzeClauseRiskOutput } from "@/ai/flows/clause-risk-analyzer";
import type { MergeCharterPartyContractOutput } from "@/ai/flows/merge-charter-party-contract";
import type { CheckComplianceOutput } from "@/ai/flows/compliance-checker";
import type { GenerateRedlineOutput } from "@/ai/flows/redline-generator";
import type { RecommendClausesOutput } from "@/ai/flows/recommend-clauses";
import type { VesselData } from "@/components/app/VesselLookup";

type GenerationOutput = MergeCharterPartyContractOutput & 
  AnalyzeClauseRiskOutput & 
  CheckComplianceOutput & 
  GenerateRedlineOutput & 
  { recommendations: RecommendClausesOutput };

export default function Home() {
  const [output, setOutput] = useState<GenerationOutput | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [activeSection, setActiveSection] = useState<string>();
  const [showCollaboration, setShowCollaboration] = useState(false);
  const [documentId] = useState(`doc-${Date.now()}`);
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

  const handleAcceptClause = (clauseId: string, clauseText: string) => {
    toast({
      title: "Clause Accepted",
      description: "The clause has been added to your contract.",
    });
    // In a real implementation, you would update the contract with the accepted clause
  };

  const handleRejectClause = (clauseId: string) => {
    toast({
      title: "Clause Rejected",
      description: "The clause has been rejected.",
    });
  };

  const handleDownloadClean = async () => {
    if (!output?.mergedContract) return;
    try {
      await downloadDocx(output.mergedContract);
      toast({
        title: "Download Started",
        description: "Clean contract is being downloaded.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "Failed to download the contract.",
      });
    }
  };

  const handleDownloadRedlined = async () => {
    if (!output?.redlinedContract) return;
    try {
      await downloadDocx(output.redlinedContract);
      toast({
        title: "Download Started",
        description: "Redlined contract is being downloaded.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "Failed to download the redlined contract.",
      });
    }
  };

  const handleSendEmail = async () => {
    if (!output?.mergedContract || !output?.redlinedContract) return;
    try {
      await sendEmail({
        cleanContract: output.mergedContract,
        redlinedContract: output.redlinedContract,
        recipientEmail: "recipient@example.com",
        subject: "Charter Party Contract",
      });
      toast({
        title: "Email Sent",
        description: "Contract has been sent via email.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Email Failed",
        description: "Failed to send the contract via email.",
      });
    }
  };

  const handleVesselDataFound = (vesselData: VesselData) => {
    toast({
      title: "Vessel data found",
      description: `Found data for ${vesselData.vesselName}. You can now use this to pre-fill your fixture recap.`,
    });
  };
  
  return (
    <div className="flex flex-col h-full bg-background">
      <AppHeader />
      <main className="flex-1 overflow-hidden">
        <div className="flex h-full">
          {/* Sidebar */}
          {showSidebar && output?.mergedContract && (
            <SidebarNavigator
              contractHtml={output.mergedContract}
              onSectionClick={setActiveSection}
              activeSection={activeSection}
            />
          )}
          
          {/* Main Content */}
          <div className="flex-1 flex">
            {/* Input Form */}
            <div className="w-1/2 relative h-full overflow-y-auto p-4 md:p-6 lg:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Contract Input</h2>
                <div className="flex items-center gap-2">
                  <DarkModeToggle />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSidebar(!showSidebar)}
                    className="md:hidden"
                  >
                    <Sidebar className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              {/* Vessel Lookup */}
              <VesselLookup onVesselDataFound={handleVesselDataFound} className="mb-6" />
              
              <InputForm onSubmit={handleGenerate} isGenerating={isGenerating} />
            </div>
            
            {/* Output Panels */}
            <div className="w-1/2 h-full overflow-y-auto bg-white/50 dark:bg-black/10 p-4 md:p-6 lg:p-8 border-l">
              <div className="flex flex-col gap-6 max-w-4xl mx-auto">
                {isGenerating ? (
                  <LoadingState />
                ) : output ? (
                  <>
                    {/* Export Actions */}
                    <div className="flex items-center gap-2 p-4 bg-muted/30 rounded-lg">
                      <Button size="sm" onClick={handleDownloadClean}>
                        <Download className="h-4 w-4 mr-2" />
                        Download Clean
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleDownloadRedlined}>
                        <Download className="h-4 w-4 mr-2" />
                        Download Redlined
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleSendEmail}>
                        <Mail className="h-4 w-4 mr-2" />
                        Send Email
                      </Button>
                      <Button 
                        size="sm" 
                        variant={showCollaboration ? "default" : "outline"}
                        onClick={() => setShowCollaboration(!showCollaboration)}
                      >
                        <Wand2 className="h-4 w-4 mr-2" />
                        {showCollaboration ? "Hide" : "Show"} Collaboration
                      </Button>
                    </div>

                    {/* Main Tabs */}
                    <Tabs defaultValue="contract" className="w-full">
                      <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="contract">Contract</TabsTrigger>
                        <TabsTrigger value="redline">Redline</TabsTrigger>
                        <TabsTrigger value="analysis">Analysis</TabsTrigger>
                        <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
                      </TabsList>

                      <TabsContent value="contract" className="mt-4">
                        <ContractPreview htmlContent={output.mergedContract} warnings={output.warnings} />
                      </TabsContent>

                      <TabsContent value="redline" className="mt-4">
                        <RedlineView redlineData={output} cleanContract={output.mergedContract} />
                      </TabsContent>

                      <TabsContent value="analysis" className="mt-4">
                        <RiskAnalysis 
                          risks={output.risks} 
                          findings={output.consistencyFindings}
                          compliance={output}
                        />
                      </TabsContent>

                      <TabsContent value="recommendations" className="mt-4">
                        <AIRecommendations
                          recommendations={output.recommendations}
                          contractText={output.mergedContract}
                          onAcceptClause={handleAcceptClause}
                          onRejectClause={handleRejectClause}
                        />
                      </TabsContent>
                    </Tabs>

                    {/* Collaborative Editor */}
                    {showCollaboration && (
                      <div className="mt-6">
                        <CollaborativeEditor
                          documentId={documentId}
                          initialContent={output.mergedContract || ""}
                          onContentChange={(newContent) => {
                            console.log("Content updated:", newContent);
                            // In a real app, you'd update the contract state here
                          }}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <InitialState />
                )}
              </div>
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
