"use client";

import { useState } from "react";
import { Download, FileWarning, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { downloadDocx } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";

interface ContractPreviewProps {
  htmlContent: string;
  warnings: string[];
}

export function ContractPreview({ htmlContent, warnings }: ContractPreviewProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const result = await downloadDocx(htmlContent);
      if (result.docxBase64) {
        const link = document.createElement("a");
        link.href = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${result.docxBase64}`;
        link.download = "charter-party-contract.docx";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({
          title: "Download Started",
          description: "Your DOCX file is downloading.",
        });
      } else {
        throw new Error("Failed to get DOCX data from the server.");
      }
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: errorMessage,
      });
    } finally {
      setIsDownloading(false);
    }
  };


  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-start justify-between">
        <div>
          <CardTitle>Merged Contract Preview</CardTitle>
          <CardDescription>
            Review the generated contract below.
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleDownload} disabled={isDownloading}>
            {isDownloading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            DOCX
          </Button>
          <Button variant="outline" size="sm" disabled>
            <Download className="mr-2 h-4 w-4" />
            PDF
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {warnings && warnings.length > 0 && (
          <Alert variant="default" className="mb-6 bg-amber-50 border-amber-200">
            <FileWarning className="h-4 w-4 text-amber-600" />
            <AlertTitle className="text-amber-800">Merge Warnings</AlertTitle>
            <AlertDescription className="text-amber-700">
              <ul className="list-disc pl-5 space-y-1 mt-2">
                {warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}
        <div className="prose prose-sm dark:prose-invert max-w-none rounded-md border p-4 h-[600px] overflow-y-auto">
          <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
        </div>
      </CardContent>
    </Card>
  );
}
