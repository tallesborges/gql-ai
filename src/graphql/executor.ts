import type { GraphQLSchema, AuthConfig } from "./schema.js";
import { buildHeaders } from "./schema.js";

export interface ExecutionResult {
  data?: unknown;
  errors?: Array<{ message: string; extensions?: unknown }>;
}

export async function executeQuery(
  endpoint: string,
  query: string,
  variables: Record<string, unknown>,
  authConfig?: AuthConfig
): Promise<ExecutionResult> {
  const headers = buildHeaders(authConfig);

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      query,
      variables,
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const result = (await response.json()) as ExecutionResult;
  return result;
}
