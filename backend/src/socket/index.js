import jwt from 'jsonwebtoken'
import prisma from '../lib/prisma.js'

const SECRET = process.env.JWT_SECRET || 'flowlearn_dev_secret_32chars_min!'

export function setupSocket(io) {
  /* Auth middleware */
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) return next(new Error('Unauthorized'))
    try {
      const payload = jwt.verify(token, SECRET)
      socket.userId = payload.id
      next()
    } catch { next(new Error('Invalid token')) }
  })

  /* Study rooms namespace */
  const study = io.of('/study')
  study.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) return next(new Error('Unauthorized'))
    try {
      const payload = jwt.verify(token, SECRET)
      socket.userId = payload.id
      next()
    } catch { next(new Error('Invalid token')) }
  })

  study.on('connection', async (socket) => {
    const roomId = socket.handshake.query?.roomId
    if (!roomId) return

    const user = await prisma.user.findUnique({
      where: { id: socket.userId },
      select: { id:true, name:true, username:true }
    })

    socket.join(roomId)
    socket.to(roomId).emit('joined', user)

    /* Send current members */
    const sockets = await study.in(roomId).fetchSockets()
    const members = sockets.map(s => ({ id:s.userId, name:s.userName }))
    study.to(roomId).emit('members', members)
    socket.userName = user?.name

    socket.on('message', (data) => {
      study.to(roomId).emit('message', {
        userId:   socket.userId,
        userName: socket.userName,
        text:     data.text,
        time:     new Date().toISOString(),
      })
    })

    socket.on('disconnect', () => {
      socket.to(roomId).emit('left', { id:socket.userId, name:socket.userName })
    })
  })

  /* Main namespace — real-time notifications */
  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`)
  })
}
