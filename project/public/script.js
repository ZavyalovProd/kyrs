let token = null
let currentChatId = null
let ws = null
let userColors = {}

function getUserColor(userId) {
    if (userColors[userId] === undefined) {
        // простой, примитивный "рандом"
        let colors = ["#ff9090", "#90b2ff", "#90ffb8", "#ffe490", "#d490ff"]
        let index = userId % colors.length
        userColors[userId] = colors[index]
    }
    return userColors[userId]
}

function api(url, method, body) {
    let options = {}
    options.method = method

    options.headers = {}
    options.headers["Content-Type"] = "application/json"
    options.headers["Authorization"] = token

    if (body != undefined && body != null) {
        let jsonString = JSON.stringify(body)
        options.body = jsonString
    }

    return fetch(url, options)
        .then(function(response) {
            return response.text()
        })
        .then(function(text) {
            try {
                let json = JSON.parse(text)
                return json
            } catch (error) {
                console.log("ОТВЕТ СЕРВЕРА:", text)
                throw error
            }
        })
}

function register() {
    let emailValue = document.getElementById("email").value
    let passwordValue = document.getElementById("password").value

    if (emailValue === "" || passwordValue === "") {
        document.getElementById("authError").textContent = "Заполните все поля"
        return
    }

    api(
        "/auth/register",
        "POST",
        {
            email: emailValue,
            password: passwordValue
        }
    )
    .then(function(data) {
        if (data.error != undefined) {
            document.getElementById("authError").textContent = data.error
            return
        }

        token = data.token
        openApp()
    })
}

function login() {
    let emailValue = document.getElementById("email").value
    let passwordValue = document.getElementById("password").value

    if (emailValue === "" || passwordValue === "") {
        document.getElementById("authError").textContent = "Заполните все поля"
        return
    }

    api(
        "/auth/login",
        "POST",
        {
            email: emailValue,
            password: passwordValue
        }
    )
    .then(function(data) {
        if (data.error != undefined) {
            document.getElementById("authError").textContent = "Неверный логин или пароль"
            return
        }

        token = data.token
        openApp()
    })
}

function openApp() {
    document.getElementById("auth").classList.add("hidden")
    document.getElementById("app").classList.remove("hidden")
    loadChats()
}

function loadChats() {
    api("/chats", "GET")
    .then(function(chats) {
        let list = document.getElementById("chatList")
        list.innerHTML = ""

        for (let i = 0; i < chats.length; i++) {
            let chat = chats[i]

            let item = document.createElement("div")
            item.className = "chat-item"
            item.textContent = chat.name

            item.onclick = function() {
                openChat(chat.id, chat.name, item)
            }

            list.appendChild(item)
        }
    })
}

function createChat() {
    let nameValue = document.getElementById("newChatName").value

    if (nameValue === "") return

    api(
        "/chats",
        "POST",
        { name: nameValue }
    )
    .then(function() {
        loadChats()
    })

    document.getElementById("newChatName").value = ""
}

function openChat(id, name, element) {
    currentChatId = id

    document.querySelectorAll(".chat-item").forEach(function(x) {
        x.classList.remove("active")
    })

    element.classList.add("active")

    document.getElementById("chatHeader").textContent = name
    document.getElementById("messages").innerHTML = ""

    if (ws != null) {
        ws.close()
    }

    let url = "ws://" + location.host + "?chatId=" + id
    ws = new WebSocket(url)

    ws.onmessage = function(event) {
        let msg = JSON.parse(event.data)
        addMessage(msg)
    }

    loadMessages()
}

function loadMessages() {
    let url = "/messages/" + currentChatId

    api(url, "GET")
    .then(function(list) {
        let box = document.getElementById("messages")
        box.innerHTML = ""

        for (let i = 0; i < list.length; i++) {
            addMessage(list[i])
        }
    })
}

function addMessage(m) {
    let wrapper = document.createElement("div")
    wrapper.className = "message"

    let block = document.createElement("div")
    block.className = "message-content"

    let color = getUserColor(m.userId)
    block.style.backgroundColor = color

    let textPart = document.createElement("div")
    textPart.textContent = m.text

    let timePart = document.createElement("div")
    timePart.textContent = m.time
    timePart.style.fontSize = "12px"
    timePart.style.opacity = "0.7"
    timePart.style.marginTop = "4px"

    block.appendChild(textPart)
    block.appendChild(timePart)
    wrapper.appendChild(block)

    messages.appendChild(wrapper)
    messages.scrollTop = messages.scrollHeight
}



function sendMessage() {
    let textValue = document.getElementById("msgText").value

    if (textValue === "" || currentChatId == null) return

    let url = "/messages/" + currentChatId

    api(url, "POST", { text: textValue })
    document.getElementById("msgText").value = ""
}
