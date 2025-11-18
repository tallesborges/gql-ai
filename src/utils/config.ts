import { mkdir, writeFile, readFile } from "fs/promises";
import { join } from "path";
import { cwd } from "process";

const CONFIG_DIR = join(cwd(), ".gql-ai");
const CONFIG_FILE = join(CONFIG_DIR, "config.json");

export interface EndpointConfig {
  url: string;
  token?: string;
  apiKey?: string;
  headers?: Record<string, string>;
}

export interface Config {
  endpoints: Record<string, EndpointConfig>;
  default?: string;
}

export async function loadConfig(): Promise<Config> {
  try {
    const content = await readFile(CONFIG_FILE, "utf-8");
    return JSON.parse(content) as Config;
  } catch {
    return { endpoints: {} };
  }
}

export async function saveConfig(config: Config): Promise<void> {
  await mkdir(CONFIG_DIR, { recursive: true });
  await writeFile(CONFIG_FILE, JSON.stringify(config, null, 2));
}

export async function getEndpoint(name: string): Promise<EndpointConfig | null> {
  const config = await loadConfig();
  return config.endpoints[name] || null;
}

export async function setEndpoint(name: string, endpoint: EndpointConfig): Promise<void> {
  const config = await loadConfig();
  config.endpoints[name] = endpoint;
  await saveConfig(config);
}

export async function removeEndpoint(name: string): Promise<void> {
  const config = await loadConfig();
  delete config.endpoints[name];
  if (config.default === name) {
    config.default = undefined;
  }
  await saveConfig(config);
}

export async function setDefault(name: string): Promise<void> {
  const config = await loadConfig();
  if (!config.endpoints[name]) {
    throw new Error(`Endpoint "${name}" not found`);
  }
  config.default = name;
  await saveConfig(config);
}

export async function getDefaultEndpoint(): Promise<EndpointConfig | null> {
  const config = await loadConfig();
  if (!config.default) {
    return null;
  }
  return config.endpoints[config.default] || null;
}

export async function listEndpoints(): Promise<Record<string, EndpointConfig>> {
  const config = await loadConfig();
  return config.endpoints;
}

export async function getConfigPath(): Promise<string> {
  return CONFIG_FILE;
}
