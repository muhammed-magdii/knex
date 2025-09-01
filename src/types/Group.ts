export interface Group {
	id: number
	name: string
	description?: string
	created_by: number
	is_private: boolean
	created_at: Date
	updated_at: Date
}

export interface GroupMember {
	id: number
	group_id: number
	user_id: number
	role: 'member' | 'admin' | 'moderator'
	joined_at: Date
	created_at: Date
	updated_at: Date
}

// Utility types for group operations
export interface GroupWithMemberCount extends Group {
	member_count: number
}

export interface GroupWithRole extends Group {
	user_role?: 'member' | 'admin' | 'moderator'
}
