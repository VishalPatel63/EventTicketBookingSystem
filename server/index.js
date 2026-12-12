


// server/server.js
//
// Server shuru karta hai: settings check, database aur cloudinary connect, phir port par sunna.

const app = require('./app');
const { env, validateEnvironment } = require('./config/env');
const database = require('./config/database');
const { cloudinaryConnect } = require('./config/cloudinary');

validateEnvironment();
database.connect();
cloudinaryConnect();

app.listen(env.port, () => {
  console.log(`App is running on port number ${env.port}`);
});