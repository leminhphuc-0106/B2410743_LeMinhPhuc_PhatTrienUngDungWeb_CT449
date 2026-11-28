const { MongoClient } = require("mongodb");

class MongoDB {
// Hàm connect.
  static connect = async (uri) => {
    if (this.client) return this.client;
    this.client = await MongoClient.connect(uri);
    return this.client;
  };
}

module.exports = MongoDB;
