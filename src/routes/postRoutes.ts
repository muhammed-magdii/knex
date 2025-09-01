import { Elysia } from 'elysia'
import knex from '../config/database'
import { PostSerializer } from '../serializers/postSerializer'
import { User } from '../types/User'

const postRoutes = new Elysia({ prefix: '/posts' })
	.post('/', async (context) => {
		const body = context.body as {
			title: string
			content: string
			user_id: number // Author
			group_id: number | null
		}

		// Verify the author exists
		const user = await knex<User>('users').where('id', body.user_id).first()
		if (!user) {
			return (
				(context.set.status = 400),
				{
					message: 'Author not found',
				}
			)
		}

		const post = await knex('posts')
			.insert({
				title: body.title,
				content: body.content,
				user_id: body.user_id,
				group_id: body.group_id,
			})
			.returning('*')

		return PostSerializer.toJSON(post[0])
	})

	.get('/', async (context) => {
		const posts = await knex('posts')
			.join('users', 'posts.user_id', 'users.id')
			.select('posts.*', 'users.name as author_name', 'users.email as author_email')
			.orderBy('created_at', 'desc')
		return posts.map(PostSerializer.toJSONWithAuthor)
	})

	// Get posts with author information joined
	.get('/:user_id', async (context) => {
		const { user_id } = context.params

		const posts = await knex('posts')
			.join('users', 'posts.user_id', 'users.id')
			.select('posts.*', 'users.name as author_name', 'users.email as author_email')
			.where('posts.user_id', user_id)
			.orderBy('posts.created_at', 'desc')

		return posts.map(PostSerializer.toJSONWithAuthor)
	})

export default postRoutes
