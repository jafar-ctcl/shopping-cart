const { MongoClient } = require('mongodb');
const state = {
    db: null
}
// Use MONGO_URI from environment when available, otherwise fall back to localhost
const url = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const client = new MongoClient(url);

module.exports.main = () => {
    const dbName = process.env.MONGO_DB_NAME || 'shopping';
    client.connect();
    console.log('Connected successfully to server');
    state.db = client.db(dbName)
}

module.exports.get = () => {
    return state.db
}
