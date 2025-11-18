#!/usr/bin/env bun
import { Command } from "commander";
import { schemaCommand } from "./src/commands/schema.js";

const program = new Command();

program
  .name("gql-ai")
  .description("AI-powered GraphQL query generator")
  .version("0.1.0");

program.addCommand(schemaCommand);

program.parse();
