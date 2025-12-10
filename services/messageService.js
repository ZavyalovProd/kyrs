import db from '../config/db.js'

export const messageService = {
  getByChatId: (chatId, callback) => {
    db.all(
      'SELECT * FROM messages WHERE chat_id = ? ORDER BY id ASC',
      [chatId],
      callback
    )
  },

  create: (chatId, userId, text, time, callback) => {
    db.run(
      'INSERT INTO messages (chat_id, user_id, text, time) VALUES (?, ?, ?, ?)',
      [chatId, userId, text, time],
      callback
    )
  },

  update: (id, text, userId, callback) => {
    db.run(
      'UPDATE messages SET text = ? WHERE id = ? AND user_id = ?',
      [text, id, userId],
      callback
    )
  },

  delete: (id, userId, callback) => {
    db.run(
      'DELETE FROM messages WHERE id = ? AND user_id = ?',
      [id, userId],
      callback
    )
  }
}
