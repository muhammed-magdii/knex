import { Elysia } from 'elysia'
import knex from '../config/database'
import { Group, GroupMember } from '../types/Group'
import { User } from '../types/User'

const groupRoutes = new Elysia({ prefix: '/groups' })
	// Create a new group
	.post('/', async (context) => {
		const body = context.body as {
			name: string
			description?: string
			created_by: number
			is_private?: boolean
		}

		// Verify user exists
		const user = await knex<User>('users').where('id', body.created_by).first()
		if (!user) {
			return context.status(400, { message: 'User not found' })
		}

		const group = await knex<Group>('groups')
			.insert({
				name: body.name,
				description: body.description,
				created_by: body.created_by,
				is_private: body.is_private || false,
			})
			.returning('*')

		// Automatically add the creator as an admin member
		await knex<GroupMember>('group_members').insert({
			group_id: group[0].id,
			user_id: body.created_by,
			role: 'admin',
		})


		return group[0]
	})

	// Get all groups (public only, unless user is a member)
	.get('/', async (context) => {
		const user_id = context.query.user_id as string

		let query = knex('groups')
			.select('groups.*', knex.raw('COUNT(group_members.id) as member_count'))
			.leftJoin('group_members', 'groups.id', 'group_members.group_id')
			.groupBy('groups.id')

		if (user_id) {
			// Include private groups where user is a member
			query = query.where((builder) => {
				builder
					.where('groups.is_private', false)
					.orWhereIn('groups.id', knex('group_members').select('group_id').where('user_id', user_id))
			})
		} else {
			// Only public groups
			query = query.where('groups.is_private', false)
		}

		const groups = await query.orderBy('groups.created_at', 'desc')
		return groups
	})

	// Get group by ID with user's role
	.get('/:id', async (context) => {
		const { id } = context.params
		const user_id = context.query.user_id as string

		const group = await knex<Group>('groups').where('id', id).first()
		if (!group) {
			return context.status(404, { message: 'Group not found' })
		}

		// Get user's role if user_id is provided
		let userRole = null
		if (user_id) {
			const membership = await knex<GroupMember>('group_members')
				.where('group_id', id)
				.where('user_id', user_id)
				.first()
			userRole = membership?.role || null
		}

		// Check if user has access to private group
		if (group.is_private && !userRole) {
			return (context.set.status = 403), { message: 'Access denied to private group' }
		}

		return { ...group, user_role: userRole }
	})

	// Join a group
	.post('/:id/join', async (context) => {
		const { id } = context.params
		const body = context.body as { user_id: number }

		const group = await knex<Group>('groups').where('id', id).first()
		if (!group) {
			return context.status(404, { message: 'Group not found' })
		}

		const existingMember = await knex<GroupMember>('group_members')
			.where('group_id', id)
			.where('user_id', body.user_id)
			.first()

		if (existingMember) {
			return context.status(400, { message: 'User is already a member' })
		}

		const member = await knex<GroupMember>('group_members')
			.insert({
				group_id: parseInt(id),
				user_id: body.user_id,
				role: 'member',
			})
			.returning('*')

		return member[0]
	})

	.get('/:id/members', async (context) => {
		const { id } = context.params

		const members = await knex('group_members')
			.join('users', 'group_members.user_id', 'users.id')
			.select('group_members.*', 'users.name as user_name', 'users.email as user_email')
			.where('group_members.group_id', id)
			.orderBy('group_members.joined_at', 'asc')

		return members
	})

	.get('/:id/members_count', async (context) => {
		const { id } = context.params

		const membersCount = await knex('group_members')
			.where('group_id', id)
			.count('id')
			.first()

		return membersCount
	})

	.delete('/:id', async (context) => {
		const { id } = context.params

		const group = await knex<Group>('groups').where('id', id).first()
		if (!group) {
			return (context.set.status = 404), { message: 'Group not found' }
		}

		await knex<Group>('groups').where('id', id).delete()
		return { message: 'Group deleted successfully' }
	})

	// Update member role (admin only)
	.patch('/:id/members/:user_id', async (context) => {
		const { id, user_id } = context.params
		const body = context.body as {
			role: 'member' | 'admin' | 'moderator'
			requester_id: number
		}

		// Verify requester is an admin
		const requesterMembership = await knex<GroupMember>('group_members')
			.where('group_id', id)
			.where('user_id', body.requester_id)
			.where('role', 'admin')
			.first()

		if (!requesterMembership) {
			return (context.set.status = 403), { message: 'Only admins can change member roles' }
		}

		const updatedMember = await knex<GroupMember>('group_members')
			.where('group_id', id)
			.where('user_id', user_id)
			.update({ role: body.role })
			.returning('*')

		return updatedMember[0]
	})

	.get('/:id/most-active', async (context) => {
		const { id } = context.params

		const mostActiveUsers = await knex('users')
			.select('users.id', 'users.name', 'users.email', knex.raw('COUNT(posts.id) as post_count'))
			.leftJoin('posts', 'users.id', 'posts.user_id')
			.where('posts.group_id', id)
			.groupBy('users.id')
			.orderBy('post_count', 'desc')
			.limit(10)

		return mostActiveUsers
	})

export default groupRoutes
