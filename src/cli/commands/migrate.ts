import { Command } from "commander";
import knex from "../../config/database";

export const migrate = new Command()
    .command("migrate")
    .description("Run migrations")
    .action(async () => {

        const result = await knex.migrate.latest();
        console.log(result);
        process.exit(0);
    });