const mongoose = require('mongoose');
const {MongoMemoryServer} = require('mongodb-memory-server');
require('dotenv').config();

let mongo;


beforeAll(async()=>{
    process.env.JWT_SECRET = 'a'.repeat(32);
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri);
});



afterEach(async () =>{
    const collections = await mongoose.connection.db.collections();
    for(const collection of collections){
        await collection.deleteMany({});
    }
})

afterAll(async ()=>{
    await mongoose.disconnect();
    await mongo.stop();
})