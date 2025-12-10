import express from 'express'
import { protect } from '../middleware/auth.js'
import { validate, schemas } from '../middleware/validate.js'
import {
  getChats,
  getChat,
  createChat,
  updateChat,
  deleteChat
} from '../controllers/chatController.js'

const router = express.Router()

router.use(protect)

router.get('/', getChats)
router.get('/:id', getChat)
router.post('/', validate(schemas.chat), createChat)
router.put('/:id', validate(schemas.chat), updateChat)
router.delete('/:id', deleteChat)

export default router
