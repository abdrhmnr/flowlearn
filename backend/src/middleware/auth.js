import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'flowlearn_dev_secret_32chars_min!'

export function auth(req, res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer '))
    return res.status(401).json({ error: 'Unauthorized' })
  try {
    const payload = jwt.verify(header.slice(7), SECRET)
    req.user = { id: payload.id }
    next()
  } catch {
    res.status(401).json({ error: 'Invalid token' })
  }
}
