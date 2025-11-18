import type { GraphQLSchema } from "./schema.js";

export interface ValidationError {
  field: string;
  type: "operation_not_found" | "field_not_found" | "unknown_type";
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: string[];
}

export function validateQuery(operationName: string, fields: string[], schema: GraphQLSchema): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];

  // Find the operation in the schema
  const { types, queryType } = schema.__schema;

  if (!queryType) {
    return {
      valid: false,
      errors: [
        {
          field: operationName,
          type: "operation_not_found",
          message: "No Query type defined in schema",
        },
      ],
      warnings: [],
    };
  }

  const queryTypeObj = types.find((t) => t.name === queryType.name);

  if (!queryTypeObj || !queryTypeObj.fields) {
    return {
      valid: false,
      errors: [
        {
          field: operationName,
          type: "operation_not_found",
          message: `Query operation type not found in schema`,
        },
      ],
      warnings: [],
    };
  }

  const operation = queryTypeObj.fields.find((f) => f.name === operationName);

  if (!operation) {
    errors.push({
      field: operationName,
      type: "operation_not_found",
      message: `Operation "${operationName}" not found in Query type. Available operations: ${queryTypeObj.fields.map((f) => f.name).join(", ")}`,
    });
  }

  // Validate requested fields (basic check - just warn if we can't resolve)
  if (fields.length === 0) {
    warnings.push("No fields specified in query");
  } else {
    for (const field of fields) {
      if (field === "__typename") {
        // __typename is always valid
        continue;
      }
      // Without full introspection of return types, we can only warn about obviously invalid patterns
      if (field.includes("(") || field.includes(")")) {
        warnings.push(`Field "${field}" has complex syntax that wasn't parsed`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
