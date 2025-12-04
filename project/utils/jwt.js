const jwt = require('jsonwebtoken')
const SECRET = 'secretkey123'

exports.generateToken = (id) => {
    return jwt.sign({ id }, SECRET, { expiresIn: '7d' })
}

exports.verifyToken = (token) => {
    return jwt.verify(token, SECRET)
}
