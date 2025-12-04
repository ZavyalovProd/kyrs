const { verifyToken } = require('../utils/jwt')

module.exports = (req, res, next) => {
    const token = req.headers.authorization

    if (!token) {
        return res.status(401).json({ error: 'No token' })
    }

    try {
        const data = verifyToken(token)
        req.userId = data.id   
        next()
    } catch (err) {
        return res.status(401).json({ error: 'Invalid token' })
    }
}
