import { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
	return knex.schema.createTable('friendships', (table) => {
		table.increments('id').primary()
		table.integer('user_id').unsigned().notNullable()
		table.integer('friend_id').unsigned().notNullable()
		table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE')
		table.foreign('friend_id').references('id').inTable('users').onDelete('CASCADE')
		table.timestamps(true, true) // created_at, updated_at
	})
}

export async function down(knex: Knex): Promise<void> {
	return knex.schema.dropTableIfExists('friendships')
}
