import { Elysia } from 'elysia'
import knex from '../config/database'
import { UserSerializer } from '../serializers/userSerializer'
import { User } from '../types/User'

const userRoutes = new Elysia({ prefix: '/users' })
	.post('/', async (context) => {
		const body = context.body as { name: string; email: string; password: string }

		const user = await knex<User>('users').where('email', body.email).first()

		if (user) {
			return context.status(400, {
				message: 'Email already exists',
			})
		}

		const insertedUser = await knex<User>('users')
			.insert({
				name: body.name,
				email: body.email,
				password: body.password,
			})
			.returning('*')

		return UserSerializer.toJSON(insertedUser[0])
	})

	.get('/count', async () => {
		const users = await knex<User>('users').count('* as count')
		return users[0]
	})

	.get('/', async (context) => {
		const page = (context.query.page as unknown as number) || 1
		const perPage = (context.query.perPage as unknown as number) || 10
		const search = (context.query.search as unknown as string) || ''

		const users = await knex<User>('users')
			.where('name', 'like', `%${search}%`)
			.limit(perPage)
			.offset((page - 1) * perPage)

		return users.map(UserSerializer.toJSON)
	})

	.post('/make-friends', async (context) => {
		const body = context.body as { user_id: number; friend_id: number }

		const user = await knex<User>('users').where('id', body.user_id).first()
		const friend = await knex<User>('users').where('id', body.friend_id).first()

		if (!user || !friend) {
			return context.status(400, { message: 'User not found' })
		}

		await knex('friendships').insert({
			user_id: body.friend_id,
			friend_id: body.user_id,
		})

		return context.status(200, { message: 'Friends made' })
	})

	.get('/suggest-groups/:user_id', async (context) => {
		const user_id = (context.params.user_id as unknown as number) || 0

		const user = await knex<User>('users').where('id', user_id).first()

		if (!user) {
			return context.status(400, { message: 'User not found' })
		}

		const friends = await knex('friendships').where('user_id', user_id)

		const groups = await knex('groups')
			.whereIn('id', friends.map((friend) => friend.friend_id))

		return groups
	})

export default userRoutes
