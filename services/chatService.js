import db from '../config/db.js'

export const chatService = {
  getAll: (callback) => {
    db.all('SELECT * FROM chats ORDER BY created_at DESC', [], callback)
  },

  getById: (id, callback) => {
    db.get('SELECT * FROM chats WHERE id = ?', [id], callback)
  },

  create: (name, userId, callback) => {
    db.run(
      'INSERT INTO chats (name, user_id) VALUES (?, ?)',
      [name, userId],
      callback
    )
  },

  update: (id, name, userId, callback) => {
    db.run(
      'UPDATE chats SET name = ? WHERE id = ? AND user_id = ?',
      [name, id, userId],
      callback
    )
  },

  delete: (id, userId, callback) => {
    db.run(
      'DELETE FROM chats WHERE id = ? AND user_id = ?',
      [id, userId],
      callback
    )
  }
}
