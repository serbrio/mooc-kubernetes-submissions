const express = require('express')
const app = express()
const PORT = process.env.todo_backend_port || 3001
const PATH = process.env.todo_backend_path || '/todos'
const todosString = process.env.todos_string || '[{"id":1, "todo": "First"},]'
const TODOS = JSON.parse(todosString)

/*
const TODOS = [
  {id: 1, todo: "First todo"},
  {id: 2, todo: "Second one"},
  {id: 3, todo: "The third one"},
]
*/

app.get(PATH, (req, res) => {
  console.log(`GET -- Todos: ${JSON.stringify(TODOS)}`);
  // res.send(TODOS);
  res.json(TODOS);
})

// Parse JSON bodies
app.use(express.json());

// Parse URL-encoded bodies (HTML forms)
app.use(express.urlencoded({ extended: true }));

app.post(PATH, (req, res) => {
  console.log(`POST -- Todo: ${req.body.todo}`); // parsed request body
  const newTodo = {
    id: TODOS.length + 1,
    todo: req.body.todo,
  }
  TODOS.push(newTodo);
  // res.json(newTodo);
  // res.json(TODOS);
  res.redirect('/');
})

app.listen(PORT, () => {
  console.log('App listening in port ' + PORT)
})
