const db = require('../database')

exports.createChat = (req, res) => {
    const name = req.body.name

    db.run(
        "INSERT INTO chats (name) VALUES (?)",
        [name],
        function(err) {
            if (err) return res.status(500).json({ error: "Ошибка базы данных" })
            res.json({ id: this.lastID, name })
        }
    )
}

exports.getChats = (req, res) => {
    db.all("SELECT * FROM chats", [], (err, rows) => {
        res.json(rows)
    })
}
