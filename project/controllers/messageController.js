const db = require('../database')

exports.getMessages = (req, res) => {
    const chatId = req.params.chatId

    db.all(
        "SELECT * FROM messages WHERE chat_id = ? ORDER BY id ASC",
        [chatId],
        function(err, rows) {
            res.json(rows)
        }
    )
}

exports.sendMessage = (req, res) => {
    const chatId = req.params.chatId
    const text = req.body.text
    const userId = req.userId

    if (!userId) {
        return res.json({ error: "нет userId" })
    }

    let date = new Date()
    let h = date.getHours().toString().padStart(2, "0")
    let m = date.getMinutes().toString().padStart(2, "0")
    let time = h + ":" + m

db.run(
    "INSERT INTO messages (chat_id, user_id, text, time) VALUES (?, ?, ?, ?)",
    [chatId, userId, text, time],
    function(err) {

        console.log("SQL insert err =", err)

        if (err) {
            return res.json({ error: "DB error" })
        }

        console.log("INSERT OK, id =", this.lastID)

        let msg = {
            id: this.lastID,
            chatId: chatId,
            userId: userId,
            text: text,
            time: time
        }

        console.log("Broadcasting msg:", msg)

        global.broadcastMessage(chatId, msg)
        res.json(msg)
    }
)

    
}
