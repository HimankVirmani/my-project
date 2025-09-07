const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
const { Low } = require('lowdb')
const { JSONFile } = require('lowdb/node')
const { nanoid } = require('nanoid')

const app = express()
const PORT = 5000

app.use(cors())
app.use(bodyParser.json({ limit: '10mb' }))

const adapter = new JSONFile('db.json')
const db = new Low(adapter, { tasks: [] })   

async function initDB() {
  await db.read()
  if (!db.data) {
    db.data = { tasks: [] }
    await db.write()
  }
}

initDB()

app.get('/tasks', async (req, res) => {
  await db.read()
  const tasks = db.data.tasks.sort((a, b) => b.timestamp - a.timestamp)
  res.json(tasks)
})

app.post('/tasks', async (req, res) => {
  const { title, description, imageUrl } = req.body
  if (!title) return res.status(400).json({ error: 'Title is required' })

  const newTask = {
    id: nanoid(),
    title,
    description,
    imageUrl,
    timestamp: Date.now(),
  }

  await db.read()
  db.data.tasks.push(newTask)
  await db.write()

  res.status(201).json(newTask)
})

app.delete('/tasks/:id', async (req, res) => {
  const id = req.params.id
  await db.read()
  const index = db.data.tasks.findIndex((task) => task.id === id)
  if (index === -1) return res.status(404).json({ error: 'Task not found' })

  db.data.tasks.splice(index, 1)
  await db.write()

  res.json({ message: 'Task deleted' })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
