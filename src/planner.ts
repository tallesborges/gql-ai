import { generateText } from "ai";
import type { LanguageModel } from "ai";

export interface QueryPlan {
  description: string;
  operation: "query" | "mutation" | "subscription";
  operationName: string;
  fields: string[];
  variables?: Record<string, unknown>;
  reasoning: string;
}

export async function generatePlan(
  model: LanguageModel,
  userPrompt: string,
  schemaDescription: string
): Promise<{ plan: QueryPlan }> {
  const { text } = await generateText({
    model,
    prompt: `You are a GraphQL query expert. A user has requested the following:

"${userPrompt}"

Based on the GraphQL schema provided below, generate a structured plan for querying the API.

SCHEMA:
${schemaDescription}

IMPORTANT: Always include fields in the response. If the schema doesn't specify exact fields, use common field names like: id, name, value, hash, timestamp, blockNumber, etc.

Respond with ONLY a valid JSON object (no markdown, no code blocks, no explanation) matching this structure:
{
  "description": "What data this query retrieves",
  "operation": "query",
  "operationName": "root field name from schema",
  "fields": ["id", "name"],
  "variables": {},
  "reasoning": "Why this approach was chosen"
}`,
  });

  const plan = JSON.parse(text) as QueryPlan;
  return { plan };
}
