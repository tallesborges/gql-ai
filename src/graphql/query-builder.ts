import type { QueryPlan } from "../ai/planner.js";

export interface GeneratedQuery {
  query: string;
  variables: Record<string, unknown>;
}

export function buildGraphQLQuery(plan: QueryPlan): GeneratedQuery {
  const operation = plan.operation;
  const operationName = plan.operationName;
  const fields = plan.fields;
  const variables = plan.variables || {};

  // Build variable definitions if needed
  let variableDefs = "";
  if (Object.keys(variables).length > 0) {
    const varList = Object.entries(variables)
      .map(([name]) => `$${name}: String`)
      .join(", ");
    variableDefs = `(${varList})`;
  }

  // Build field selection
  const fieldSelection = fields.join("\n  ");

  const query = `${operation} ${operationName}Query ${variableDefs} {
  ${operationName} ${buildArgumentString(variables)} {
    ${fieldSelection}
  }
}`;

  return {
    query: query.trim(),
    variables,
  };
}

function buildArgumentString(variables: Record<string, unknown>): string {
  if (Object.keys(variables).length === 0) {
    return "";
  }

  const args = Object.entries(variables)
    .map(([name]) => `${name}: $${name}`)
    .join(", ");

  return `(${args})`;
}

export function formatQuery(queryStr: string): string {
  return queryStr;
}
