import { Command } from "commander";
import { fetchSchema, cacheSchema, loadCachedSchema, getSchemaCachePath } from "../schema.js";

export const schemaCommand = new Command("schema")
  .description("Manage GraphQL schema introspection and caching");

schemaCommand
  .command("fetch <endpoint> [name]")
  .description("Fetch and cache schema from GraphQL endpoint")
  .action(async (endpoint: string, name?: string) => {
    const schemaName = name || "default";
    try {
      console.log(`Fetching schema from ${endpoint}...`);
      const schema = await fetchSchema(endpoint);
      const cachePath = await cacheSchema(schemaName, schema);
      console.log(`✓ Schema cached to ${cachePath}`);
    } catch (error) {
      console.error(`✗ Error:`, error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

schemaCommand
  .command("show [name]")
  .description("Display cached schema")
  .action(async (name?: string) => {
    const schemaName = name || "default";
    try {
      const schema = await loadCachedSchema(schemaName);
      if (!schema) {
        console.error(`✗ No cached schema found for "${schemaName}"`);
        process.exit(1);
      }
      console.log(JSON.stringify(schema, null, 2));
    } catch (error) {
      console.error(`✗ Error:`, error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

schemaCommand
  .command("refresh <endpoint> [name]")
  .description("Refresh cached schema from endpoint")
  .action(async (endpoint: string, name?: string) => {
    const schemaName = name || "default";
    try {
      console.log(`Refreshing schema from ${endpoint}...`);
      const schema = await fetchSchema(endpoint);
      const cachePath = await cacheSchema(schemaName, schema);
      console.log(`✓ Schema refreshed and cached to ${cachePath}`);
    } catch (error) {
      console.error(`✗ Error:`, error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

schemaCommand
  .command("path [name]")
  .description("Show cache path for schema")
  .action(async (name?: string) => {
    const schemaName = name || "default";
    const cachePath = await getSchemaCachePath(schemaName);
    console.log(cachePath);
  });
