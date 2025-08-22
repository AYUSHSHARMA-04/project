"use client";

import { Download, FileWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";

interface ContractPreviewProps {
  htmlContent: string;
  warnings: string[];
}

export function ContractPreview({ htmlContent, warnings }: ContractPreviewProps) {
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
          <Button variant="outline" size="sm" disabled>
            <Download className="mr-2 h-4 w-4" />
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
