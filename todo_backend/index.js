import express from 'express'
const app = express()
import { Client } from 'pg'

const PORT = process.env.todo_backend_port || 3001
const PATH = process.env.todo_backend_path || '/todos'

const getTodosQuery = process.env.get_todos_query
const insertTodoQuery = process.env.insert_todo_query
const postgresUser = process.env.postgres_user || "postgres"
const postgresPassword = process.env.postgres_password
const postgresPort = process.env.postgres_port || 5432
const postgresHost = process.env.postgres_host

const clientConfig = {
    user: postgresUser,
    password: postgresPassword,
    port: postgresPort,
    host: postgresHost,
}

async function getTodos() {
  const client = await new Client(clientConfig).connect();
  try {
    const respond = await client.query(getTodosQuery);
    const todos = respond.rows;
    // console.log(`getTodos() -- JSON.stringify(todos): ${JSON.stringify(todos)}`);
    return todos;
  } catch (err) {
    console.error(err)
  } finally {
    await client.end()
  }
}

async function insertTodo(todoString) {
  const client = await new Client(clientConfig).connect();
  try {
    const respond = await client.query(insertTodoQuery, [todoString]);
  } catch (err) {
    console.error(err)
  } finally {
    await client.end()
  }
}

app.get(PATH, (req, res) => {
  getTodos().then(function(todos) {
    console.log(`GET -- todos: ${JSON.stringify(todos)}`);
    res.send(todos);
  })
})

// Parse JSON bodies
app.use(express.json());

// Parse URL-encoded bodies (HTML forms)
app.use(express.urlencoded({ extended: true }));

app.post(PATH, (req, res) => {
  const todoString = req.body.todo;
  console.log(`POST -- request body.todo: ${todoString}`); // parsed request body
  insertTodo(todoString).then()
  res.redirect('/');
})

app.listen(PORT, () => {
  console.log('App listening in port ' + PORT)
})
