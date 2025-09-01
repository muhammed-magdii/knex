export interface Post {
	id: number
	title: string
	content: string
	user_id: number // Author of the post
	group_id: number | null
	created_at: Date
	updated_at: Date
}

export interface PostWithAuthor extends Post {
	author_name: string
	author_email: string
}