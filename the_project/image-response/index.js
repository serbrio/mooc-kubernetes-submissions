const Koa = require('koa')
const path = require('path')
const fs = require('fs')
const http = require('http')

const app = new Koa()
const PORT = process.env.PORT || 3000
const IMG_FINDER_PORT = process.env.IMG_FINDER_PORT || 3001

const directory = path.join('/', 'usr', 'src', 'app', 'files')
const publicDirectory = path.join('/', 'usr', 'src', 'app', 'public')
const imgFilePath = path.join(directory, 'image.jpg')
const startTimePath = path.join(directory, 'start_time.txt')
const startTime = {dateObj: null}
const imgFinderPath = `http://localhost:${IMG_FINDER_PORT}`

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
  http.get(imgFinderPath, (res) => { 
    console.log(`Requested image-finder, response: ${res.statusCode}`);
  })
}

const writeStartTime = (timeObj) => {
  fs.writeFile(startTimePath, timeObj.toISOString(), (err) => {
    if (err) {
      console.log(`FAILED TO WRITE FILE ${startTimePath}`, '----------------', err);
    }
  });
}

app.use(async ctx => {
  // console.log('Request url:', ctx.url)
  if (ctx.path.includes('favicon.ico')) return
  if (ctx.path.includes ('/.well-known/appspecific/com.chrome.devtools.json')) return
  
  const currentTime = new Date();
  // If the start time is not set (is null), try to read it from the file system. 
  if (!startTime.dateObj) {
    const dateBuffer = await getFile(startTimePath)
    // If file found, save start time from the file into the startTime variable.
    if (dateBuffer) {
      startTime.dateObj = new Date(dateBuffer.toString())
    }
    else { 
      startTime.dateObj = currentTime // Else set start time to the current time.
    }
  }
  // Get the image.
  const imageBuffer = await getFile(imgFilePath)
  // If the image file is not found on the file system, return a 404 response.
  if (!imageBuffer) { 
    requestImageFinder() // Make image-finder find a new image.
    startTime.dateObj = currentTime // Update the start time variable: new image - new start time.
    writeStartTime(currentTime) // Update the start time file with the current time.
    const html = await fs.promises.readFile(path.join(publicDirectory, 'image-not-found.html'), 'utf8')
    ctx.type = 'html'
    ctx.body = html
    ctx.status = 404  
    return
  }
  // If the image file is found, return it as a base64-encoded string in an HTML response.
  const base64Image = imageBuffer.toString('base64')
  const html = await fs.promises.readFile(path.join(publicDirectory, 'index.html'), 'utf8')
  ctx.type = 'html'
  ctx.body = html.replace('<%= base64Image %>', base64Image)
  ctx.status = 200

  // Check if the start time was more than 10 minutes ago.
  if (startTime.dateObj && (currentTime - startTime.dateObj) > 600000) {
    requestImageFinder() // Make image-finder find a new image.
    startTime.dateObj = currentTime // Update the start time variable: new image - new start time.
    writeStartTime(currentTime); // Update the start time file with the current time.
  }
});

console.log('Started')

app.listen(PORT)
