import { Command } from "commander";
import { fetchSchema, cacheSchema, loadCachedSchema, getSchemaCachePath } from "../graphql/schema.js";
import { resolveEndpoint } from "../utils/command-helpers.js";

export const schemaCommand = new Command("schema")
  .description("Manage GraphQL schema introspection and caching");

schemaCommand
   .command("fetch [endpoint] [name]")
   .description("Fetch and cache schema from GraphQL endpoint (endpoint name or URL)")
   .action(async (endpoint?: string, name?: string) => {
     try {
       const { endpoint: url, authConfig } = await resolveEndpoint(endpoint);

       const schemaName = name || "default";
       console.log(`Fetching schema from ${url}...`);

       const schema = await fetchSchema(url, authConfig);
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
   .command("refresh [endpoint] [name]")
   .description("Refresh cached schema from endpoint (endpoint name or URL)")
   .action(async (endpoint?: string, name?: string) => {
     try {
       const { endpoint: url, authConfig } = await resolveEndpoint(endpoint);

       const schemaName = name || "default";
       console.log(`Refreshing schema from ${url}...`);

       const schema = await fetchSchema(url, authConfig);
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
