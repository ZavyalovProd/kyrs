import express from 'express'
import cors from 'cors'
import http from 'http'
import { WebSocketServer } from 'ws'
import path from 'path'
import { fileURLToPath } from 'url'

import { env } from './config/env.js'
import authRoutes from './routes/auth.js'
import chatRoutes from './routes/chats.js'
import messageRoutes from './routes/messages.js'
import { setBroadcast } from './controllers/messageController.js'
import { notFound } from './middleware/notFound.js'
import { errorHandler } from './middleware/errorHandler.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

app.use('/api/auth', authRoutes)
app.use('/api/chats', chatRoutes)
app.use('/api/messages', messageRoutes)

app.use(notFound)
app.use(errorHandler)

const server = http.createServer(app)
const wss = new WebSocketServer({ server })

const wsClients = {}

wss.on('connection', (socket, req) => {
  const url = new URL(req.url, `http://localhost:${env.PORT}`)
  const chatId = url.searchParams.get('chatId')

  if (!wsClients[chatId]) wsClients[chatId] = []
  wsClients[chatId].push(socket)

  console.log(`Client connected to chat ${chatId}`)

  socket.on('close', () => {
    wsClients[chatId] = wsClients[chatId].filter((s) => s !== socket)
    console.log(`Client disconnected from chat ${chatId}`)
  })
})

const broadcastMessage = (chatId, message) => {
  if (!wsClients[chatId]) return
  wsClients[chatId].forEach((ws) => {
    ws.send(JSON.stringify(message))
  })
}

setBroadcast(broadcastMessage)

server.listen(env.PORT, () => {
  console.log(`Сервер запущен: http://localhost:${env.PORT}`)
})
