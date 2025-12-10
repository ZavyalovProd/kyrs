import express from 'express'
import { protect } from '../middleware/auth.js'
import { validate, schemas } from '../middleware/validate.js'
import {
  getMessages,
  sendMessage,
  updateMessage,
  deleteMessage
} from '../controllers/messageController.js'

const router = express.Router()

router.use(protect)

router.get('/:chatId', getMessages)
router.post('/:chatId', validate(schemas.message), sendMessage)
router.put('/:id', validate(schemas.message), updateMessage)
router.delete('/:id', deleteMessage)

export default router
