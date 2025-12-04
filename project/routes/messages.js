const express = require('express')
const router = express.Router()
const controller = require('../controllers/messageController')

router.get('/:chatId', controller.getMessages)
router.post('/:chatId', controller.sendMessage)

module.exports = router
