import { Command } from "commander";
import { createDatabase } from "./commands/createDatabase";
import { migrate } from "./commands/migrate";

const program = new Command();


program
  .name("cli")
  .description("CLI for database operations")
  .version("1.0.0");

// Register the createDatabase command
program.addCommand(createDatabase);
program.addCommand(migrate);

// Parse the command line arguments
program.parse();

