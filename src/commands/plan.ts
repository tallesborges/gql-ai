import { Command } from "commander";
import { openai } from "@ai-sdk/openai";
import { generatePlan } from "../planner.js";
import { buildGraphQLQuery } from "../query-builder.js";
import { loadCachedSchema } from "../schema.js";
import { summarizeSchema } from "../schema-summarizer.js";
import { validateQuery } from "../query-validator.js";

export const planCommand = new Command("plan")
  .description("Generate a GraphQL query plan from user text")
  .arguments("<text>")
  .option("-s, --schema <name>", "Schema name to use (default: default)")
  .option("-m, --model <model>", "LLM model to use (default: gpt-5-nano)")
  .option("--show-plan", "Show the plan before the query")
  .action(
    async (
      text: string,
      options?: { schema?: string; model?: string; showPlan?: boolean },
    ) => {
      try {
        const schemaName = options?.schema || "default";
        const modelName = options?.model || "gpt-5-nano";

        // Load cached schema
        const schema = await loadCachedSchema(schemaName);
        if (!schema) {
          console.error(`✗ No cached schema found for "${schemaName}"`);
          process.exit(1);
        }

        // Get the model
        const model = openai(modelName);

        // Generate plan
        console.log(`Generating plan using ${modelName}...\n`);
        const schemaDescription = summarizeSchema(schema);
        const { plan } = await generatePlan(model, text, schemaDescription);

        // Display plan if requested
        if (options?.showPlan) {
          console.log("Plan:");
          console.log(JSON.stringify(plan, null, 2));
          console.log();
        }

        // Build query from plan
        const { query, variables } = buildGraphQLQuery(plan);

        // Validate query against schema
        const validation = validateQuery(
          plan.operationName,
          plan.fields,
          schema,
        );

        // Display results
        console.log("Generated Query:");
        console.log(query);

        if (Object.keys(variables).length > 0) {
          console.log("\nVariables:");
          console.log(JSON.stringify(variables, null, 2));
        }

        // Show validation results
        if (!validation.valid) {
          console.log("\n⚠ Validation Errors:");
          for (const error of validation.errors) {
            console.log(`  - ${error.field}: ${error.message}`);
          }
        }

        if (validation.warnings.length > 0) {
          console.log("\n⚠ Warnings:");
          for (const warning of validation.warnings) {
            console.log(`  - ${warning}`);
          }
        }

        // Show reasoning
        console.log(`\nReasoning: ${plan.reasoning}`);
      } catch (error) {
        console.error(
          `✗ Error:`,
          error instanceof Error ? error.message : error,
        );
        process.exit(1);
      }
    },
  );
