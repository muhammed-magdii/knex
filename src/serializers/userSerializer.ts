import { User } from '../types/User'
export interface UserSerializer {
	id: number
	name: string
	email: string
}

export class UserSerializer {
	static toJSON(user: User): UserSerializer {
		return {
			id: user.id,
			name: user.name,
			email: user.email,
		}
	}
}
