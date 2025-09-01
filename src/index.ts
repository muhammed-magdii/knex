import { Elysia } from 'elysia'
import groupRoutes from './routes/groupRoutes'
import postRoutes from './routes/postRoutes'
import userRoutes from './routes/userRoutes'

const app = new Elysia()
	.get('/', () => 'Hello Elysia')
	.use(userRoutes)
	.use(postRoutes)
	.use(groupRoutes)
	.listen(3000)

console.log(`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`)
