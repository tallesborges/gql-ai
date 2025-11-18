import { Command } from "commander";
import { openai } from "@ai-sdk/openai";
import { generateAndValidateQuery, resolveEndpoint } from "../utils/command-helpers.js";
import { executeQuery } from "../graphql/executor.js";
import { DEFAULT_MODEL, DEFAULT_SCHEMA } from "../utils/constants.js";

export const runCommand = new Command("run")
  .description("Generate and execute a GraphQL query from user text")
  .arguments("<text>")
  .option("-s, --schema <name>", "Schema name to use (default: default)")
  .option("-m, --model <model>", `LLM model to use (default: ${DEFAULT_MODEL})`)
  .option("-e, --endpoint <name>", "Endpoint name or URL (default: default endpoint)")
  .option("--show-plan", "Show the plan before execution")
  .option("--show-query", "Show the query before execution")
  .action(
    async (
      text: string,
      options?: { schema?: string; model?: string; endpoint?: string; showPlan?: boolean; showQuery?: boolean },
    ) => {
      try {
        const schemaName = options?.schema || DEFAULT_SCHEMA;
        const modelName = options?.model || DEFAULT_MODEL;
        const model = openai(modelName);

        const { endpoint, authConfig } = await resolveEndpoint(
          options?.endpoint,
        );

        console.log(`Generating plan using ${modelName}...\n`);
        const { plan, query, validation } = await generateAndValidateQuery(
          schemaName,
          model,
          text,
        );

        if (options?.showPlan) {
          console.log("Plan:");
          console.log(JSON.stringify(plan, null, 2));
          console.log();
        }

        if (!validation.valid) {
          console.log("⚠ Validation Errors:");
          for (const error of validation.errors) {
            console.log(`  - ${error.field}: ${error.message}`);
          }
          process.exit(1);
        }

        if (validation.warnings.length > 0) {
          console.log("⚠ Warnings:");
          for (const warning of validation.warnings) {
            console.log(`  - ${warning}`);
          }
          console.log();
        }

        if (options?.showQuery) {
          console.log("Query:");
          console.log(query.query);
          console.log("\nVariables:");
          console.log(JSON.stringify(query.variables, null, 2));
          console.log();
        }

        // Execute query
        console.log(`Executing query on ${endpoint}...\n`);
        const result = await executeQuery(endpoint, query.query, query.variables, authConfig);

        if (result.errors) {
          console.error("✗ GraphQL Errors:");
          for (const error of result.errors) {
            console.error(`  - ${error.message}`);
          }
          process.exit(1);
        }

        console.log("Result:");
        console.log(JSON.stringify(result.data, null, 2));
      } catch (error) {
        console.error(
          `✗ Error:`,
          error instanceof Error ? error.message : error,
        );
        process.exit(1);
      }
    },
  );
