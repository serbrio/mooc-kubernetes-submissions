import express from 'express'
const app = express()
// import fs from 'node:fs'
import { Client } from 'pg'

const PORT = process.env.pingpong_app_port || 3000
// Get updated counter query: 'UPDATE pings SET counter=counter+1 RETURNING counter AS counter'
const getUpdatedCounterQuery = process.env.get_updated_counter_query
const postgresUser = process.env.postgres_user || "postgres"
const postgresPassword = process.env.postgres_password
const postgresPort = process.env.postgres_port || 5432
const postgresHost = process.env.postgres_host

async function getUpdatedCounter() {
  const client = await new Client({
    user: postgresUser,
    password: postgresPassword,
    port: postgresPort,
    host: postgresHost,
  }).connect();
  try {
    const respond = await client.query(getUpdatedCounterQuery);
    const counter = respond.rows[0].counter;
    console.log(`Updated counter: ${counter}`);
    return counter;
  } catch (err) {
    console.error(err)
  } finally {
    await client.end()
  }
}

/*
const filePath = "/usr/src/app/files/pong.txt"

function saveCounterNewFile(counter) {
	fs.writeFile(filePath, counter.toString(), function(err) {
		if(err) { return console.log(err) }
		console.log("Saved to file: " + counter)
	})
}
*/

app.get('/pingpong', (req, res) => {
  getUpdatedCounter().then(function(counter) {
    res.send(`pong ${counter}`);
  })
})

app.get('/pings', (req, res) => {
  getUpdatedCounter().then(function(counter) {
    res.send(counter.toString());
  })
})

app.listen(PORT, () => {
  console.log(`App listening in port ${PORT}`)
})
