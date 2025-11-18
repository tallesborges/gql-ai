import type { LanguageModel } from "ai";
import { generatePlan } from "../ai/planner.js";
import { buildGraphQLQuery } from "../graphql/query-builder.js";
import { loadCachedSchema } from "../graphql/schema.js";
import { summarizeSchema } from "../ai/schema-summarizer.js";
import { validateQuery } from "../graphql/query-validator.js";
import { getDefaultEndpoint, getEndpoint } from "./config.js";
import type { QueryPlan } from "../ai/planner.js";
import type { GeneratedQuery } from "../graphql/query-builder.js";
import type { ValidationResult } from "../graphql/query-validator.js";
import type { AuthConfig } from "../graphql/schema.js";

export interface QueryGenerationResult {
  plan: QueryPlan;
  query: GeneratedQuery;
  validation: ValidationResult;
}

export interface EndpointResolution {
  endpoint: string;
  authConfig: AuthConfig;
}

export async function generateAndValidateQuery(
  schemaName: string,
  model: LanguageModel,
  userText: string,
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

export async function resolveEndpoint(
  endpointOption?: string,
): Promise<EndpointResolution> {
  let endpoint: string;
  let authConfig: AuthConfig = {};

  if (endpointOption) {
    if (
      endpointOption.startsWith("http://") ||
      endpointOption.startsWith("https://")
    ) {
      endpoint = endpointOption;
    } else {
      const configEndpoint = await getEndpoint(endpointOption);
      if (!configEndpoint) {
        throw new Error(`Endpoint "${endpointOption}" not found`);
      }
      endpoint = configEndpoint.url;
      authConfig = {
        token: configEndpoint.token,
        apiKey: configEndpoint.apiKey,
        headers: configEndpoint.headers,
      };
    }
  } else {
    const defaultEndpoint = await getDefaultEndpoint();
    if (!defaultEndpoint) {
      throw new Error(
        "No endpoint specified and no default endpoint configured",
      );
    }
    endpoint = defaultEndpoint.url;
    authConfig = {
      token: defaultEndpoint.token,
      apiKey: defaultEndpoint.apiKey,
      headers: defaultEndpoint.headers,
    };
  }

  return { endpoint, authConfig };
}
