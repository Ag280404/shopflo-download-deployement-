
import { GoogleGenAI, Type } from "@google/genai";
import { ExperimentPlan } from "../types";

// Note: Always initialize with process.env.API_KEY as per requirements.
// Fallback is handled by the demo logic below if the key is missing.
const API_KEY = process.env.API_KEY;

const EXPERIMENT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    hypothesis: { type: Type.STRING },
    targeting: {
      type: Type.OBJECT,
      properties: {
        userType: { type: Type.STRING },
        device: { type: Type.STRING },
        paymentMethod: { type: Type.STRING },
        gateway: { type: Type.STRING },
        cartValueMin: { type: Type.NUMBER },
        pincodeBucket: { type: Type.STRING },
      }
    },
    variants: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          changes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                module: { type: Type.STRING },
                key: { type: Type.STRING },
                value: { type: Type.STRING },
              },
              required: ["module", "key", "value"]
            }
          }
        },
        required: ["name", "changes"]
      }
    },
    primaryMetric: { type: Type.STRING },
    secondaryMetrics: { type: Type.ARRAY, items: { type: Type.STRING } },
    guardrails: { type: Type.ARRAY, items: { type: Type.STRING } },
    sampleSizeHeuristic: { type: Type.STRING },
    runtimeDays: { type: Type.NUMBER }
  },
  required: ["hypothesis", "targeting", "variants", "primaryMetric", "secondaryMetrics", "guardrails", "sampleSizeHeuristic", "runtimeDays"]
};

export async function generateAIInsight(segmentData: any): Promise<{ title: string; evidence: string[]; recommendedFixes: string[]; experimentPlan: ExperimentPlan }> {
  // Use mock if no key available in environment
  if (!API_KEY || API_KEY === "demo_key") {
    return {
      title: `Checkout Friction in ${segmentData.name}`,
      evidence: [
        `Observed ${segmentData.metricLift.toFixed(2)}% spike in abandonment compared to baseline.`,
        `High concentration of failures at the 'payment_attempt' stage for ${segmentData.name}.`,
        `Users spending 45s more than average in this segment.`
      ],
      recommendedFixes: [
        "Optimize the loading state for the selected gateway.",
        "Add trust badges and reassurance copy near the CTA.",
        "Pre-fetch payment credentials where possible."
      ],
      experimentPlan: {
        hypothesis: `If we reduce friction for ${segmentData.name} by providing clearer feedback, conversion will improve.`,
        targeting: { device: segmentData.device as any },
        variants: [
          { name: "control", changes: [] },
          { name: "optimized_flow", changes: [{ module: "checkout", key: "ux_variant", value: "high_trust" }] }
        ],
        primaryMetric: "Conversion Rate",
        secondaryMetrics: ["Abandonment Rate"],
        guardrails: ["Customer Support Tickets"],
        sampleSizeHeuristic: "50,000 visitors",
        runtimeDays: 7
      }
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a Root Cause Analysis and Experiment Plan for the following segment data: ${JSON.stringify(segmentData)}. Return JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            evidence: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedFixes: { type: Type.ARRAY, items: { type: Type.STRING } },
            experimentPlan: EXPERIMENT_SCHEMA as any
          },
          required: ["title", "evidence", "recommendedFixes", "experimentPlan"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Generation failed", error);
    throw error;
  }
}
