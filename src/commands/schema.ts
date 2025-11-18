import { Command } from "commander";
import { fetchSchema, cacheSchema, loadCachedSchema, getSchemaCachePath, type AuthConfig } from "../schema.js";
import { getEndpoint, getDefaultEndpoint } from "../config.js";

export const schemaCommand = new Command("schema")
  .description("Manage GraphQL schema introspection and caching");

schemaCommand
   .command("fetch [endpoint] [name]")
   .description("Fetch and cache schema from GraphQL endpoint (endpoint name or URL)")
   .action(async (endpoint?: string, name?: string) => {
     try {
       let url: string;
       let authConfig: AuthConfig = {};

       if (!endpoint) {
         // Try to use default endpoint
         const defaultEndpoint = await getDefaultEndpoint();
         if (!defaultEndpoint) {
           console.error(`✗ Error: No endpoint specified and no default endpoint configured`);
           process.exit(1);
         }
         url = defaultEndpoint.url;
         authConfig = {
           token: defaultEndpoint.token,
           apiKey: defaultEndpoint.apiKey,
           headers: defaultEndpoint.headers,
         };
       } else if (endpoint.startsWith("http://") || endpoint.startsWith("https://")) {
         // It's a URL
         url = endpoint;
       } else {
         // Try to load from config
         const configEndpoint = await getEndpoint(endpoint);
         if (!configEndpoint) {
           console.error(`✗ Error: Endpoint "${endpoint}" not found in config`);
           process.exit(1);
         }
         url = configEndpoint.url;
         authConfig = {
           token: configEndpoint.token,
           apiKey: configEndpoint.apiKey,
           headers: configEndpoint.headers,
         };
       }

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
       let url: string;
       let authConfig: AuthConfig = {};

       if (!endpoint) {
         // Try to use default endpoint
         const defaultEndpoint = await getDefaultEndpoint();
         if (!defaultEndpoint) {
           console.error(`✗ Error: No endpoint specified and no default endpoint configured`);
           process.exit(1);
         }
         url = defaultEndpoint.url;
         authConfig = {
           token: defaultEndpoint.token,
           apiKey: defaultEndpoint.apiKey,
           headers: defaultEndpoint.headers,
         };
       } else if (endpoint.startsWith("http://") || endpoint.startsWith("https://")) {
         // It's a URL
         url = endpoint;
       } else {
         // Try to load from config
         const configEndpoint = await getEndpoint(endpoint);
         if (!configEndpoint) {
           console.error(`✗ Error: Endpoint "${endpoint}" not found in config`);
           process.exit(1);
         }
         url = configEndpoint.url;
         authConfig = {
           token: configEndpoint.token,
           apiKey: configEndpoint.apiKey,
           headers: configEndpoint.headers,
         };
       }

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
