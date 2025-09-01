import { Command } from "commander";
// import knex from "../../config/database"
import { runCommand } from "../helpers/runCommand";

export const createDatabase = new Command()
    .command("create-database")
    .description("Create a new database")
    .action(async () => {

        runCommand("psql", ["-c", "CREATE DATABASE IF NOT EXISTS " + process.env.DATABASE_NAME]);

        //await knex.raw("CREATE DATABASE IF NOT EXISTS " + process.env.DATABASE_NAME);
    });

    