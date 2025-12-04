const db = require('../database')
const bcrypt = require('bcrypt')
const { generateToken } = require('../utils/jwt')

exports.register = (req, res) => {
    const { email, password } = req.body;

    const hash = bcrypt.hashSync(password, 10)

    db.run(
        `INSERT INTO users (email, password) VALUES (?, ?)`,
        [email, hash],
        function(err) {
            if (err) return res.status(400).json({ error: 'Данный email уже зарегестрирован' })

            const token = generateToken(this.lastID)
            res.json({ token })
        }
    );
};

exports.login = (req, res) => {
    const { email, password } = req.body
    db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, user) => {
        if (!user) return res.status(400).json({ error: 'Такого пользователя не существует' })

        const ok = bcrypt.compareSync(password, user.password);
        if (!ok) return res.status(400).json({ error: 'Неправильный логин или пароль' })

        const token = generateToken(user.id)
        res.json({ token })
    })
}
