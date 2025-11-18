import type { LanguageModel } from "ai";
import { generatePlan } from "./planner.js";
import { buildGraphQLQuery } from "./query-builder.js";
import { loadCachedSchema } from "./schema.js";
import { summarizeSchema } from "./schema-summarizer.js";
import { validateQuery } from "./query-validator.js";
import type { QueryPlan } from "./planner.js";
import type { GeneratedQuery } from "./query-builder.js";
import type { ValidationResult } from "./query-validator.js";

export interface QueryGenerationResult {
  plan: QueryPlan;
  query: GeneratedQuery;
  validation: ValidationResult;
}

export async function generateAndValidateQuery(
  schemaName: string,
  model: LanguageModel,
  userText: string
): Promise<QueryGenerationResult> {
  const schema = await loadCachedSchema(schemaName);
  if (!schema) {
    throw new Error(`No cached schema found for "${schemaName}"`);
  }

  const schemaDescription = summarizeSchema(schema);
  const { plan } = await generatePlan(model, userText, schemaDescription);
  const query = buildGraphQLQuery(plan);
  const validation = validateQuery(plan.operationName, plan.fields, schema);

  return { plan, query, validation };
}
