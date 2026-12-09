import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { lookupUniversityInformation } from "./universityData.js";

export const getUniversityInformationTool = tool(
  async (input) => {
    console.log("[Tool Execution] get_university_information:", JSON.stringify(input));
    const result = lookupUniversityInformation(input.topic);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Retrieve official internal university policy information for a specific topic such as attendance, examination, fees, library, assignments, or scholarship.",
    schema: z.object({
      topic: z
        .string()
        .trim()
        .min(1)
        .describe(
          "Policy topic to look up (e.g., 'attendance', 'examination', 'fees', 'library', 'assignments', 'scholarship', or the user's queried topic)"
        ),
    }),
  }
);
