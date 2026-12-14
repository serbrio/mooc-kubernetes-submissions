const express = require('express')
const app = express()
const fs = require('node:fs')
const PORT = process.env.PORT || 3000

var counter = 0
const filePath = "/usr/src/app/files/pong.txt"

function saveCounterNewFile(counter) {
	fs.writeFile(filePath, counter.toString(), function(err) {
		if(err) { return console.log(err) }
		console.log("Saved to file: " + counter)
	})
}

// Save counter to file when the server starts
// only if the file does not exist.
/*
if (!fs.existsSync(filePath)) {
  saveCounterNewFile(counter)
}
*/

app.get('/pingpong', (req, res) => {
  counter++;
  // saveCounterNewFile(counter);
  res.send("pong " + counter);
})

app.get('/pings', (req, res) => {
  counter++;
  // saveCounterNewFile(counter);
  res.send(counter.toString());
})

app.listen(PORT, () => {
  console.log('App listening in port ' + PORT)
})
