import { mkdir, writeFile, readFile } from "fs/promises";
import { join } from "path";
import { cwd } from "process";

const CACHE_DIR = join(cwd(), ".gql-ai");

export interface AuthConfig {
  token?: string;
  apiKey?: string;
  headers?: Record<string, string>;
}

export function buildHeaders(authConfig?: AuthConfig): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (!authConfig) {
    return headers;
  }

  if (authConfig.headers) {
    Object.assign(headers, authConfig.headers);
  }

  if (authConfig.token) {
    headers["Authorization"] = `Bearer ${authConfig.token}`;
  }

  if (authConfig.apiKey) {
    headers["X-API-Key"] = authConfig.apiKey;
  }

  return headers;
}

export interface GraphQLSchema {
  __schema: {
    types: Array<{
      kind: string;
      name: string;
      description?: string;
      fields?: Array<{
        name: string;
        type: unknown;
        description?: string;
      }>;
    }>;
    queryType: { name: string } | null;
    mutationType: { name: string } | null;
    subscriptionType: { name: string } | null;
  };
}

export async function fetchSchema(endpoint: string, authConfig?: AuthConfig): Promise<GraphQLSchema> {
  const introspectionQuery = `
    query IntrospectionQuery {
      __schema {
        types {
          kind
          name
          description
          fields {
            name
            type {
              kind
              name
              ofType {
                kind
                name
              }
            }
            description
          }
        }
        queryType { name }
        mutationType { name }
        subscriptionType { name }
      }
    }
  `;

  const headers = buildHeaders(authConfig);

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({ query: introspectionQuery }),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const json = await response.json() as { data?: GraphQLSchema; errors?: unknown[] };

  if (json.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
  }

  if (!json.data) {
    throw new Error("No schema data returned");
  }

  return json.data;
}

export async function cacheSchema(
  schemaName: string,
  schema: GraphQLSchema
): Promise<string> {
  await mkdir(CACHE_DIR, { recursive: true });
  const cachePath = join(CACHE_DIR, `${schemaName}.json`);
  await writeFile(cachePath, JSON.stringify(schema, null, 2));
  return cachePath;
}

export async function loadCachedSchema(schemaName: string): Promise<GraphQLSchema | null> {
  try {
    const cachePath = join(CACHE_DIR, `${schemaName}.json`);
    const content = await readFile(cachePath, "utf-8");
    return JSON.parse(content) as GraphQLSchema;
  } catch {
    return null;
  }
}

export async function getSchemaCachePath(schemaName: string): Promise<string> {
  return join(CACHE_DIR, `${schemaName}.json`);
}
