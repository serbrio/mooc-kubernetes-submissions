const Koa = require('koa')
const path = require('path')
const fs = require('fs')
const axios = require('axios')
const app = new Koa()
const PORT = process.env.image_finder_port || 3001

// const directory = path.join('/', 'usr', 'src', 'app', 'files')
const sharedDirPath = process.env.shared_dir_path
// const imageFilePath = path.join(directory, 'image.jpg')
const imageFileName = process.env.image_file_name
const imageFilePath = path.join(sharedDirPath, imageFileName)
const imageSourcePath = process.env.image_external_source_path

const fileAlreadyExists = async () => new Promise(res => {
  fs.stat(imageFilePath, (err, stats) => {
    if (err || !stats) return res(false)
    return res(true)
  })
})

const findAFile = async () => {
  if (await fileAlreadyExists()) return

  await new Promise(res => fs.mkdir(sharedDirPath, (err) => res()))
  const response = await axios.get(imageSourcePath, { responseType: 'stream' })
  response.data.pipe(fs.createWriteStream(imageFilePath))
}

const removeFile = async () => new Promise(res => fs.unlink(imageFilePath, (err) => res()))

app.use(async ctx => {
  if (ctx.path.includes('favicon.ico')) return
  // Get a new image
  await removeFile()
  findAFile()
  ctx.status = 200
});

console.log('Started')

findAFile()

app.listen(PORT)
