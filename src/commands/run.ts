import { Command } from "commander";
import { openai } from "@ai-sdk/openai";
import { generateAndValidateQuery } from "../command-helpers.js";
import { executeQuery } from "../executor.js";
import { getDefaultEndpoint, getEndpoint } from "../config.js";

export const runCommand = new Command("run")
  .description("Generate and execute a GraphQL query from user text")
  .arguments("<text>")
  .option("-s, --schema <name>", "Schema name to use (default: default)")
  .option("-m, --model <model>", "LLM model to use (default: gpt-5-nano)")
  .option("-e, --endpoint <name>", "Endpoint name or URL (default: default endpoint)")
  .option("--show-plan", "Show the plan before execution")
  .option("--show-query", "Show the query before execution")
  .action(
    async (
      text: string,
      options?: { schema?: string; model?: string; endpoint?: string; showPlan?: boolean; showQuery?: boolean },
    ) => {
      try {
        const schemaName = options?.schema || "default";
        const modelName = options?.model || "gpt-5-nano";
        const model = openai(modelName);

        // Get endpoint
        let endpoint: string;
        let authConfig: any = {};

        if (options?.endpoint) {
          if (options.endpoint.startsWith("http://") || options.endpoint.startsWith("https://")) {
            endpoint = options.endpoint;
          } else {
            const configEndpoint = await getEndpoint(options.endpoint);
            if (!configEndpoint) {
              console.error(`✗ Endpoint "${options.endpoint}" not found`);
              process.exit(1);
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
            console.error(`✗ No endpoint specified and no default endpoint configured`);
            process.exit(1);
          }
          endpoint = defaultEndpoint.url;
          authConfig = {
            token: defaultEndpoint.token,
            apiKey: defaultEndpoint.apiKey,
            headers: defaultEndpoint.headers,
          };
        }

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
        console.error(`✗ Error:`, error instanceof Error ? error.message : error);
        process.exit(1);
      }
    },
  );
