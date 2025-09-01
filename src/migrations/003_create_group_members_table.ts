import { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
	return knex.schema.createTable('group_members', (table) => {
		table.increments('id').primary()
		table.integer('group_id').unsigned().notNullable()
		table.integer('user_id').unsigned().notNullable()
		table.enum('role', ['member', 'admin', 'moderator']).notNullable().defaultTo('member')
		table.timestamp('joined_at').defaultTo(knex.fn.now())
		table.timestamps(true, true) // created_at, updated_at

		// Foreign key constraints
		table.foreign('group_id').references('id').inTable('groups').onDelete('CASCADE')
		table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE')

		// Ensure a user can only have one membership per group
		table.unique(['group_id', 'user_id'])

		// Indexes for better query performance
		table.index(['group_id'])
		table.index(['user_id'])
		table.index(['role'])
	})
}

export async function down(knex: Knex): Promise<void> {
	return knex.schema.dropTableIfExists('group_members')
} 