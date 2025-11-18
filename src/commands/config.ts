import { Command } from "commander";
import {
  setEndpoint,
  removeEndpoint,
  setDefault,
  listEndpoints,
  getConfigPath,
  loadConfig,
} from "../utils/config.js";

export const configCommand = new Command("config")
  .description("Manage endpoint configurations");

configCommand
  .command("add <name> <url>")
  .description("Add a new endpoint configuration")
  .option("-t, --token <token>", "Bearer token for authentication")
  .option("-k, --api-key <key>", "API key for authentication")
  .option("-h, --header <header...>", "Additional headers (format: Name=Value)")
  .action(async (name: string, url: string, options?: { token?: string; apiKey?: string; header?: string[] }) => {
    try {
      const endpoint: any = { url };

      if (options?.token) {
        endpoint.token = options.token;
      }
      if (options?.apiKey) {
        endpoint.apiKey = options.apiKey;
      }
      if (options?.header) {
        endpoint.headers = {};
        for (const header of options.header) {
          const [key, value] = header.split("=");
          if (key && value) {
            endpoint.headers[key] = value;
          }
        }
      }

      await setEndpoint(name, endpoint);
      console.log(`✓ Endpoint "${name}" added`);
    } catch (error) {
      console.error(`✗ Error:`, error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

configCommand
  .command("remove <name>")
  .description("Remove an endpoint configuration")
  .action(async (name: string) => {
    try {
      await removeEndpoint(name);
      console.log(`✓ Endpoint "${name}" removed`);
    } catch (error) {
      console.error(`✗ Error:`, error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

configCommand
  .command("set-default <name>")
  .description("Set default endpoint")
  .action(async (name: string) => {
    try {
      await setDefault(name);
      console.log(`✓ Default endpoint set to "${name}"`);
    } catch (error) {
      console.error(`✗ Error:`, error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

configCommand
  .command("list")
  .description("List all endpoints")
  .action(async () => {
    try {
      const config = await loadConfig();
      const endpoints = await listEndpoints();

      if (Object.keys(endpoints).length === 0) {
        console.log("No endpoints configured");
        return;
      }

      console.log("\nConfigured endpoints:\n");
      for (const [name, endpoint] of Object.entries(endpoints)) {
        const isDefault = config.default === name ? " (default)" : "";
        console.log(`  ${name}${isDefault}`);
        console.log(`    URL: ${endpoint.url}`);
        if (endpoint.token) {
          console.log(`    Token: ***${endpoint.token.slice(-8)}`);
        }
        if (endpoint.apiKey) {
          console.log(`    API Key: ***${endpoint.apiKey.slice(-8)}`);
        }
        if (endpoint.headers) {
          console.log(`    Headers: ${JSON.stringify(endpoint.headers)}`);
        }
        console.log();
      }
    } catch (error) {
      console.error(`✗ Error:`, error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

configCommand
  .command("show")
  .description("Show config file location and contents")
  .action(async () => {
    try {
      const path = await getConfigPath();
      const config = await loadConfig();
      console.log(`Config file: ${path}\n`);
      console.log(JSON.stringify(config, null, 2));
    } catch (error) {
      console.error(`✗ Error:`, error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

configCommand
  .command("path")
  .description("Show config file path")
  .action(async () => {
    try {
      const path = await getConfigPath();
      console.log(path);
    } catch (error) {
      console.error(`✗ Error:`, error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });
