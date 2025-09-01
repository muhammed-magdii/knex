import { Post, PostWithAuthor } from '../types/Post'

export interface PostSerializer {
	id: number
	title: string
	content: string
	user_id: number
	group_id: number | null
	created_at: Date
	updated_at: Date
}

export interface PostWithAuthorSerializer extends PostSerializer {
	author_name: string
	author_email: string
}

export class PostSerializer {
	static toJSON(post: Post): PostSerializer {
		return {
			id: post.id,
			title: post.title,
			content: post.content,
			user_id: post.user_id,
			group_id: post.group_id,
			created_at: post.created_at,
			updated_at: post.updated_at,
		}
	}

	static toJSONWithAuthor(post: PostWithAuthor): PostWithAuthorSerializer {
		return {
			id: post.id,
			title: post.title,
			content: post.content,
			user_id: post.user_id,
			created_at: post.created_at,
			updated_at: post.updated_at,
			author_name: post.author_name,
			author_email: post.author_email,
			group_id: post.group_id,
		}
	}

}
