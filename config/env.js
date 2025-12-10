import dotenv from 'dotenv'
dotenv.config()

export const env = {
  PORT: process.env.PORT || 3000,
  DB_PATH: process.env.DB_PATH || './database/app.db',
  JWT_SECRET: process.env.JWT_SECRET || 'fallback_secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d'
}
