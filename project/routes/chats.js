const express = require('express')
const router = express.Router()
const controller = require('../controllers/chatController')

router.post('/', controller.createChat)
router.get('/', controller.getChats)

module.exports = router
