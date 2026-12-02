const express = require('express')
const app = express()

var counter = 0

app.get('/pingpong', (req, res) => {
  res.send("pong " + counter);
  counter++;
})

app.listen(3000, () => {
  console.log('App listening in port 3000')
})
