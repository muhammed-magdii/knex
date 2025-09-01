/* eslint-disable no-console */
import type { Knex } from 'knex'

import { readdir } from 'fs/promises'
import { basename, extname, join, resolve } from 'path'

/**
 * Custom migration source for Knex that handles class-based migrations
 * This eliminates the need for createMigration exports in every file
 */
export class ClassMigrationSource {
	private migrationDirectory: string

	constructor(migrationDirectory: string) {
		// Resolve the absolute path from the current working directory
		this.migrationDirectory = resolve(process.cwd(), migrationDirectory)
	}

	/**
	 * Get all migration files
	 */
	async getMigrations(): Promise<string[]> {
		try {
			const files = await readdir(this.migrationDirectory)
			return files
				.filter((file) => extname(file) === '.ts' || extname(file) === '.js')
				.sort()
				.map((file) => basename(file, extname(file)))
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
				console.warn(`Migrations directory not found: ${this.migrationDirectory}`)
				return []
			}

			throw new Error(`Failed to read migrations directory: ${error}`)
		}
	}

	/**
	 * Get the migration name from filename
	 */
	getMigrationName(migration: string): string {
		return migration
	}

	/**
	 * Get the migration object with up/down functions
	 */
	async getMigration(migration: string): Promise<Knex.Migration> {
		const migrationPath = join(this.migrationDirectory, `${migration}.ts`)

		try {
			// Note: Dynamic imports are not cached in require.cache
			// Each dynamic import returns a fresh module instance

			// Dynamic import the migration file
			const migrationModule = await import(migrationPath)

			return {
				up: migrationModule.up,
				down: migrationModule.down,
			}
		} catch (error) {
			throw new Error(`Failed to load migration ${migration}: ${error}`)
		}
	}
}
