const express = require('express')
const cors = require('cors')
const http = require('http')
const { WebSocketServer } = require('ws')
const path = require('path')

const authRoutes = require('./routes/auth')
const chatRoutes = require('./routes/chats')
const messageRoutes = require('./routes/messages')

const authenticate = require('./middleware/auth')

const app = express()
app.use(cors())
app.use(express.json())

app.use(express.static(path.join(__dirname, 'public')))
app.use('/auth', authRoutes)
app.use('/chats', authenticate, chatRoutes)
app.use('/messages', authenticate, messageRoutes)

const server = http.createServer(app)
const wss = new WebSocketServer({ server })

let wsClients = {};

wss.on('connection', (socket, req) => {
    const url = new URL(req.url, 'http://localhost')
    const chatId = url.searchParams.get('chatId')

    if (!wsClients[chatId]) wsClients[chatId] = []
    wsClients[chatId].push(socket)

    socket.on('close', () => {
        wsClients[chatId] = wsClients[chatId].filter(s => s !== socket)
    })
})

function broadcastMessage(chatId, message) {
    if (!wsClients[chatId]) return
    wsClients[chatId].forEach(ws => {
        ws.send(JSON.stringify(message))
    });
}

global.broadcastMessage = broadcastMessage

server.listen(3000, () => {
    console.log('Server running on port 3000')
})
