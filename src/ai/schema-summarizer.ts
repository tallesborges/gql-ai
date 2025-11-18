import type { GraphQLSchema } from "../graphql/schema.js";

export function summarizeSchema(schema: GraphQLSchema): string {
  const { types, queryType, mutationType, subscriptionType } = schema.__schema;

  let summary = "";

  // Add query type info
  if (queryType) {
    summary += `\n## Query Operations\n`;
    const queryTypeObj = types.find((t) => t.name === queryType.name);
    if (queryTypeObj?.fields) {
      for (const field of queryTypeObj.fields) {
        summary += `- \`${field.name}\`: ${field.description || "No description"}\n`;
      }
    }
  }

  // Add mutation type info
  if (mutationType) {
    summary += `\n## Mutations\n`;
    const mutationTypeObj = types.find((t) => t.name === mutationType.name);
    if (mutationTypeObj?.fields) {
      for (const field of mutationTypeObj.fields) {
        summary += `- \`${field.name}\`: ${field.description || "No description"}\n`;
      }
    }
  }

  // Add subscription type info
  if (subscriptionType) {
    summary += `\n## Subscriptions\n`;
    const subscriptionTypeObj = types.find((t) => t.name === subscriptionType.name);
    if (subscriptionTypeObj?.fields) {
      for (const field of subscriptionTypeObj.fields) {
        summary += `- \`${field.name}\`: ${field.description || "No description"}\n`;
      }
    }
  }

  // Add available object types
  const objectTypes = types.filter((t) => t.kind === "OBJECT" && !t.name.startsWith("__"));
  if (objectTypes.length > 0) {
    summary += `\n## Available Types\n`;
    for (const type of objectTypes.slice(0, 20)) {
      summary += `- \`${type.name}\`: ${type.description || "No description"}\n`;
    }
    if (objectTypes.length > 20) {
      summary += `... and ${objectTypes.length - 20} more types\n`;
    }
  }

  return summary;
}
