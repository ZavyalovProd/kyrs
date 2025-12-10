import { messageService } from '../services/messageService.js'

let broadcastMessage = null

export const setBroadcast = (fn) => {
  broadcastMessage = fn
}

export const getMessages = (req, res) => {
  const { chatId } = req.params

  messageService.getByChatId(chatId, (err, messages) => {
    if (err) return res.status(500).json({ error: 'Ошибка базы данных' })
    res.json(messages)
  })
}

export const sendMessage = (req, res) => {
  const { chatId } = req.params
  const { text } = req.body
  const userId = req.user.id

  const date = new Date()
  const h = date.getHours().toString().padStart(2, '0')
  const m = date.getMinutes().toString().padStart(2, '0')
  const time = `${h}:${m}`

  messageService.create(chatId, userId, text, time, function (err) {
    if (err) return res.status(500).json({ error: 'Ошибка базы данных' })

    const msg = {
      id: this.lastID,
      chat_id: Number(chatId),
      user_id: userId,
      text,
      time
    }

    if (broadcastMessage) {
      broadcastMessage(chatId, msg)
    }

    res.status(201).json(msg)
  })
}

export const updateMessage = (req, res) => {
  const { id } = req.params
  const { text } = req.body
  const userId = req.user.id

  messageService.update(id, text, userId, function (err) {
    if (err) return res.status(500).json({ error: 'Ошибка базы данных' })
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Сообщение не найдено или нет доступа' })
    }

    res.json({ id: Number(id), text })
  })
}

export const deleteMessage = (req, res) => {
  const { id } = req.params
  const userId = req.user.id

  messageService.delete(id, userId, function (err) {
    if (err) return res.status(500).json({ error: 'Ошибка базы данных' })
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Сообщение не найдено или нет доступа' })
    }

    res.json({ message: 'Сообщение удалено' })
  })
}
