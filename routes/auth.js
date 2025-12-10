import express from 'express'
import { register, login, getMe } from '../controllers/authController.js'
import { validate, schemas } from '../middleware/validate.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

router.post('/register', validate(schemas.register), register)
router.post('/login', validate(schemas.login), login)
router.get('/me', protect, getMe)

export default router
