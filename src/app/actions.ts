"use server";

import { analyzeClauseRisk } from "@/ai/flows/clause-risk-analyzer";
import { checkCompliance } from "@/ai/flows/compliance-checker";
import { convertToDocx } from "@/ai/flows/convert-to-docx";
import { generateRedline } from "@/ai/flows/redline-generator";
import { recommendClauses } from "@/ai/flows/recommend-clauses";
import { mergeCharterPartyContract } from "@/ai/flows/merge-charter-party-contract";

interface ContractInputs {
  fixtureRecap: string;
  baseContract: string;
  negotiatedClauses: string;
}

export async function generateContract(inputs: ContractInputs) {
  try {
    // Step 1: Generate clause recommendations
    const recommendationsResult = await recommendClauses({
      fixtureRecap: inputs.fixtureRecap,
      baseContract: inputs.baseContract,
    });

    // Step 2: Merge the contract
    const mergedResult = await mergeCharterPartyContract({
      fixtureRecap: inputs.fixtureRecap,
      baseContract: inputs.baseContract,
      negotiatedClauses: inputs.negotiatedClauses,
    });

    if (!mergedResult?.mergedContract) {
      console.error("AI merge failed, no contract returned.", mergedResult.warnings);
      throw new Error("AI failed to merge the contract. The model may be overloaded. Please try again later.");
    }
    
    // Step 3: Analyze risks
    const riskResult = await analyzeClauseRisk({
      contractText: mergedResult.mergedContract,
    });

    // Step 4: Check compliance
    const complianceResult = await checkCompliance({
      contractText: mergedResult.mergedContract,
      fixtureRecap: inputs.fixtureRecap,
    });

    // Step 5: Generate redline version
    const redlineResult = await generateRedline({
      baseContract: inputs.baseContract,
      negotiatedClauses: inputs.negotiatedClauses,
      mergedContract: mergedResult.mergedContract,
    });

    return {
      ...mergedResult,
      ...riskResult,
      ...complianceResult,
      ...redlineResult,
      recommendations: recommendationsResult,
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

export async function sendEmail(contractData: {
  cleanContract: string;
  redlinedContract: string;
  recipientEmail: string;
  subject: string;
}) {
    try {
        // This would integrate with your email service (SendGrid, AWS SES, etc.)
        console.log("Sending email to:", contractData.recipientEmail);
        console.log("Subject:", contractData.subject);
        
        // For demo purposes, return success
        return { success: true, messageId: "demo-message-id" };
    } catch (error) {
        console.error("Error sending email:", error);
        throw error;
    }
}

export async function fetchVesselData(vesselName: string) {
    try {
        // Mock API call to vessel data service
        const response = await fetch(`https://api.vesseldata.com/vessel/lookup?name=${encodeURIComponent(vesselName)}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                // Add your API key here
                // 'Authorization': `Bearer ${process.env.VESSEL_API_KEY}`,
            },
        });

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error(`Vessel "${vesselName}" not found in the database.`);
            }
            throw new Error(`API request failed with status ${response.status}`);
        }

        const data = await response.json();
        
        // Validate the response structure
        if (!data || typeof data !== 'object') {
            throw new Error('Invalid response format from vessel API');
        }

        // Return structured vessel data
        return {
            success: true,
            data: {
                name: data.name || vesselName,
                owner: data.owner || 'Unknown',
                charterer: data.charterer || 'Unknown',
                loa: data.loa || 'Unknown', // Length Overall
                dwt: data.dwt || 'Unknown', // Deadweight Tonnage
                built: data.built || 'Unknown',
                flag: data.flag || 'Unknown',
                imo: data.imo || 'Unknown',
                mmsi: data.mmsi || 'Unknown',
                callSign: data.callSign || 'Unknown',
                vesselType: data.vesselType || 'Unknown',
                classification: data.classification || 'Unknown',
            }
        };
    } catch (error) {
        console.error("Error fetching vessel data:", error);
        
        // Return a structured error response
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
            data: null
        };
    }
}
