const Koa = require('koa')
const path = require('path')
const fs = require('fs')
const http = require('http')
const view = require('koa-view')
const app = new Koa()

const PORT = process.env.image_response_port || 3000
const IMAGE_UPDATE_INTERVAL = process.env.image_update_interval || 600000
const IMAGE_FINDER_PORT = process.env.image_finder_port || 3001
//const sharedDirPath = path.join('/', 'usr', 'src', 'app', 'files')
const sharedDirPath = process.env.shared_dir_path
//const templatesPath = path.join('./', 'public')
const templatesPath = process.env.image_response_templates_path

const imageFileName = process.env.image_file_name
const imageFilePath = path.join(sharedDirPath, imageFileName)

const startTimeFileName = process.env.start_time_file_name
const startTimeFilePath = path.join(sharedDirPath, startTimeFileName)

const startTime = {dateObj: null}
// As image-finder and image-response (this) apps reside in the same POD, 
// we can use localhost + PORT to send requests between them 
const imageFinderUrl = `http://localhost:${IMAGE_FINDER_PORT}`
// const todosUrl = `http://todo-backend-svc:2345/todos`
const todoBackendServiceHost = process.env.todo_backend_service_host
const todoBackendServicePort = process.env.todo_backend_service_port
const todoBackendPath = process.env.todo_backend_path
const todosUrl = `${todoBackendServiceHost}:${todoBackendServicePort}${todoBackendPath}`

const getFile = async (path) => new Promise(res => {
  fs.readFile(path, (err, buffer) => {
    if (err) {
      console.log(`FAILED TO READ FILE ${path}`, '----------------', err);
      return res(null);
    }
    res(buffer)
  })
})

const requestImageFinder = () => {
  http.get(imageFinderUrl, (res) => { 
    console.log(`Requested image-finder, response: ${res.statusCode}`);
  })
}

async function requestTodos(path) {
  try {
    const response = await fetch(path);
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const result = await response.json();
    // console.log(`requestTodos func result: ${JSON.stringify(result)}`);
    return result
  } catch (error) {
    console.error(error.message);
  }
}

const writeStartTime = (timeObj) => {
  fs.writeFile(startTimeFilePath, timeObj.toISOString(), (err) => {
    if (err) {
      console.log(`FAILED TO WRITE FILE ${startTimeFilePath}`, '----------------', err);
    }
  });
}

function updateStartTime(currentTime) {
  startTime.dateObj = currentTime; // Update the start time variable: new image - new start time.
  writeStartTime(currentTime); // Update the start time file with the current time.
}

app.use(view(templatesPath));

app.use(async ctx => {
  // console.log('Request url:', ctx.url)
  if (ctx.path.includes('favicon.ico')) return
  if (ctx.path.includes ('/.well-known/appspecific/com.chrome.devtools.json')) return
  
  const currentTime = new Date();
  // If the start time is not set (is null), try to read it from the file system. 
  if (!startTime.dateObj) {
    const dateBuffer = await getFile(startTimeFilePath)
    // If start time file found, save its value into the startTime variable.
    if (dateBuffer) {
      startTime.dateObj = new Date(dateBuffer.toString())
    }
    else { 
      startTime.dateObj = currentTime // Else set start time to the current time.
    }
  }
  // Get the image.
  const imageBuffer = await getFile(imageFilePath)
  // If the image file is not found on the file system, return a 404 response.
  if (!imageBuffer) { 
    requestImageFinder() // Make image-finder find a new image.
    updateStartTime(currentTime) // Update start time variable and file.
    await ctx.render('image-not-found')
    ctx.type = 'html'
    ctx.status = 404  
    return
  }
  // If the image file is found:
  // get todos from todo-backend
  const TODOS = await requestTodos(todosUrl) 
  // console.log(`FROM app.use --- JSON.stringify(TODOS): ${JSON.stringify(TODOS)}`)
  // convert image to a base64-encoded string
  const base64Image = imageBuffer.toString('base64');
  // pass base64Image and TODOS to render
  await ctx.render('todos', {base64Image: base64Image, todos: TODOS});
  ctx.type = 'html'
  ctx.status = 200

  // Check if the start time was more than 10 minutes ago.
  if (startTime.dateObj && (currentTime - startTime.dateObj) > IMAGE_UPDATE_INTERVAL) {
    requestImageFinder() // Make image-finder find a new image.
    updateStartTime(currentTime) // Update start time variable and file.
  }
});

console.log('Started')

app.listen(PORT)
