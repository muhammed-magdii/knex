import knex from 'knex'

const knexInstance = knex({
	client: 'pg',
	connection: {
		connectionString: process.env.DATABASE_URL || 'postgresql://postgres:admin@localhost:5432/knex',
	},
	migrations: {
		directory: './src/migrations',
		tableName: 'migrations',
	},
})

export default knexInstance
