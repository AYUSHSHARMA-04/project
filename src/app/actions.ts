"use server";

import { analyzeClauseRisk } from "@/ai/flows/clause-risk-analyzer";
import { convertToDocx } from "@/ai/flows/convert-to-docx";
import { mergeCharterPartyContract } from "@/ai/flows/merge-charter-party-contract";

interface ContractInputs {
  fixtureRecap: string;
  baseContract: string;
  negotiatedClauses: string;
}

export async function generateContract(inputs: ContractInputs) {
  try {
    const mergedResult = await mergeCharterPartyContract({
      fixtureRecap: inputs.fixtureRecap,
      baseContract: inputs.baseContract,
      negotiatedClauses: inputs.negotiatedClauses,
    });

    if (!mergedResult?.mergedContract) {
      console.error("AI merge failed, no contract returned.", mergedResult.warnings);
      throw new Error("AI failed to merge the contract. The model may be overloaded. Please try again later.");
    }
    
    const riskResult = await analyzeClauseRisk({
      contractText: mergedResult.mergedContract,
    });

    return {
      ...mergedResult,
      ...riskResult,
    };
  } catch (error) {
    console.error("Error during contract generation:", error);
    // Re-throw the error to be caught by the client
    throw error;
  }
}

export async function downloadDocx(htmlContent: string) {
    try {
        return await convertToDocx({ htmlContent });
    } catch (error) {
        console.error("Error during DOCX conversion:", error);
        throw error;
    }
}
