const API_URL = '/api'
let token = localStorage.getItem('token')
let currentChatId = null
let ws = null

const userColors = {}

const authScreen = document.getElementById('auth-screen')
const appScreen = document.getElementById('app-screen')
const authForm = document.getElementById('auth-form')
const authError = document.getElementById('auth-error')
const chatList = document.getElementById('chat-list')
const chatHeader = document.getElementById('chat-header')
const messagesEl = document.getElementById('messages')
const msgText = document.getElementById('msg-text')
const newChatName = document.getElementById('new-chat-name')

function getUserColor(userId) {
  if (!userColors[userId]) {
    const colors = ['#ff9090', '#90b2ff', '#90ffb8', '#ffe490', '#d490ff']
    userColors[userId] = colors[userId % colors.length]
  }
  return userColors[userId]
}

async function api(url, method, body) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  }

  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`
  }

  if (body) {
    options.body = JSON.stringify(body)
  }

  const res = await fetch(API_URL + url, options)
  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.error || 'Ошибка сервера')
  }

  return data
}

function showAuth() {
  authScreen.classList.add('active')
  appScreen.classList.remove('active')
  authError.textContent = ''
  authForm.reset()
}

function showApp() {
  authScreen.classList.remove('active')
  appScreen.classList.add('active')
  loadChats()
}

async function loadChats() {
  try {
    const chats = await api('/chats', 'GET')
    chatList.innerHTML = ''

    chats.forEach((chat) => {
      const item = document.createElement('div')
      item.className = 'chat-item'
      item.textContent = chat.name
      item.onclick = () => openChat(chat.id, chat.name, item)
      chatList.appendChild(item)
    })
  } catch (err) {
    console.error(err)
  }
}

async function createChat() {
  const name = newChatName.value.trim()
  if (!name) return

  try {
    await api('/chats', 'POST', { name })
    newChatName.value = ''
    loadChats()
  } catch (err) {
    alert(err.message)
  }
}

function openChat(id, name, element) {
  currentChatId = id

  document.querySelectorAll('.chat-item').forEach((el) => {
    el.classList.remove('active')
  })
  element.classList.add('active')

  chatHeader.innerHTML = `<div class="header-title">${name}</div>`
  messagesEl.innerHTML = ''

  if (ws) {
    ws.close()
  }

  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
  ws = new WebSocket(`${protocol}//${location.host}?chatId=${id}`)

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data)
    addMessage(msg)
  }

  loadMessages()
}

async function loadMessages() {
  try {
    const messages = await api(`/messages/${currentChatId}`, 'GET')
    messagesEl.innerHTML = ''
    messages.forEach((msg) => addMessage(msg))
  } catch (err) {
    console.error(err)
  }
}

function addMessage(msg) {
  const wrapper = document.createElement('div')
  wrapper.className = 'message'

  const block = document.createElement('div')
  block.className = 'message-content'
  block.style.backgroundColor = getUserColor(msg.user_id)

  const textPart = document.createElement('div')
  textPart.textContent = msg.text

  const timePart = document.createElement('div')
  timePart.className = 'message-time'
  timePart.textContent = msg.time

  block.appendChild(textPart)
  block.appendChild(timePart)
  wrapper.appendChild(block)

  messagesEl.appendChild(wrapper)
  messagesEl.scrollTop = messagesEl.scrollHeight
}

async function sendMessage() {
  const text = msgText.value.trim()
  if (!text || !currentChatId) return

  try {
    await api(`/messages/${currentChatId}`, 'POST', { text })
    msgText.value = ''
  } catch (err) {
    alert(err.message)
  }
}

authForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  const action = e.submitter.dataset.action

  const email = document.getElementById('email').value.trim()
  const password = document.getElementById('password').value
  const name = document.getElementById('name').value.trim()

  if (!email || !password) {
    authError.textContent = 'Заполните все поля'
    return
  }

  try {
    const endpoint = action === 'login' ? '/auth/login' : '/auth/register'
    const body = { email, password }
    if (action === 'register') body.name = name || 'User'

    const data = await api(endpoint, 'POST', body)
    token = data.token
    localStorage.setItem('token', token)
    showApp()
  } catch (err) {
    authError.textContent = err.message
  }
})

document.getElementById('logout').addEventListener('click', () => {
  localStorage.removeItem('token')
  token = null
  currentChatId = null
  if (ws) ws.close()
  showAuth()
})

document.getElementById('create-chat').addEventListener('click', createChat)
document.getElementById('send-message').addEventListener('click', sendMessage)

msgText.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') sendMessage()
})

newChatName.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') createChat()
})

if (token) {
  api('/auth/me', 'GET')
    .then(() => showApp())
    .catch(() => {
      localStorage.removeItem('token')
      token = null
      showAuth()
    })
} else {
  showAuth()
}
