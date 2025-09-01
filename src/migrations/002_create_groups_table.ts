import { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
	return knex.schema.createTable('groups', (table) => {
		table.increments('id').primary()
		table.string('name').notNullable()
		table.text('description')
		table.integer('created_by').unsigned().notNullable() // Group creator/owner
		table.foreign('created_by').references('id').inTable('users').onDelete('CASCADE')
		table.boolean('is_private').notNullable().defaultTo(false) // Public or private group
		table.timestamps(true, true) // created_at, updated_at
	})
}

export async function down(knex: Knex): Promise<void> {
	return knex.schema.dropTableIfExists('groups')
}
