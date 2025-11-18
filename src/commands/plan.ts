import { Command } from "commander";
import { openai } from "@ai-sdk/openai";
import { generateAndValidateQuery } from "../utils/command-helpers.js";
import { DEFAULT_MODEL, DEFAULT_SCHEMA } from "../utils/constants.js";

export const planCommand = new Command("plan")
  .description("Generate a GraphQL query plan from user text")
  .arguments("<text>")
  .option("-s, --schema <name>", "Schema name to use (default: default)")
  .option("-m, --model <model>", `LLM model to use (default: ${DEFAULT_MODEL})`)
  .option("--show-plan", "Show the plan before the query")
  .action(
    async (
      text: string,
      options?: { schema?: string; model?: string; showPlan?: boolean },
    ) => {
      try {
        const schemaName = options?.schema || DEFAULT_SCHEMA;
        const modelName = options?.model || DEFAULT_MODEL;
        const model = openai(modelName);

        console.log(`Generating plan using ${modelName}...\n`);
        const { plan, query, validation } = await generateAndValidateQuery(
          schemaName,
          model,
          text,
        );

        // Display plan if requested
        if (options?.showPlan) {
          console.log("Plan:");
          console.log(JSON.stringify(plan, null, 2));
          console.log();
        }

        // Display results
        console.log("Generated Query:");
        console.log(query.query);

        if (Object.keys(query.variables).length > 0) {
          console.log("\nVariables:");
          console.log(JSON.stringify(query.variables, null, 2));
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
