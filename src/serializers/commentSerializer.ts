import { Comment } from "../types/Comment"

export interface CommentSerializer {
	id: number
	content: string
}

export class CommentSerializer {
	static toJSON(comment: Comment): CommentSerializer {
		return {
			id: comment.id,
			content: comment.content,
		}
	}
}
