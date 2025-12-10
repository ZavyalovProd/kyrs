import { chatService } from '../services/chatService.js'

export const getChats = (req, res) => {
  chatService.getAll((err, chats) => {
    if (err) return res.status(500).json({ error: 'Ошибка базы данных' })
    res.json(chats)
  })
}

export const getChat = (req, res) => {
  const { id } = req.params

  chatService.getById(id, (err, chat) => {
    if (err) return res.status(500).json({ error: 'Ошибка базы данных' })
    if (!chat) return res.status(404).json({ error: 'Чат не найден' })
    res.json(chat)
  })
}

export const createChat = (req, res) => {
  const { name } = req.body
  const userId = req.user.id

  chatService.create(name, userId, function (err) {
    if (err) return res.status(500).json({ error: 'Ошибка базы данных' })

    res.status(201).json({
      id: this.lastID,
      name,
      user_id: userId
    })
  })
}

export const updateChat = (req, res) => {
  const { id } = req.params
  const { name } = req.body
  const userId = req.user.id

  chatService.update(id, name, userId, function (err) {
    if (err) return res.status(500).json({ error: 'Ошибка базы данных' })
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Чат не найден или нет доступа' })
    }

    res.json({ id: Number(id), name })
  })
}

export const deleteChat = (req, res) => {
  const { id } = req.params
  const userId = req.user.id

  chatService.delete(id, userId, function (err) {
    if (err) return res.status(500).json({ error: 'Ошибка базы данных' })
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Чат не найден или нет доступа' })
    }

    res.json({ message: 'Чат удалён' })
  })
}
