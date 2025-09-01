import { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
	return knex.schema.createTable('posts', (table) => {
		table.increments('id').primary()
		table.string('title').notNullable()
		table.text('content')
		table.integer('user_id').unsigned().notNullable()
		table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE')
		table.integer('group_id').unsigned().nullable()
		table.foreign('group_id').references('id').inTable('groups').onDelete('CASCADE')
		table.timestamps(true, true) // created_at, updated_at
	})
}

export async function down(knex: Knex): Promise<void> {
	return knex.schema.dropTableIfExists('posts')
}
