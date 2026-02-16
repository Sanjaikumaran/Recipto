import { MongoClient, ObjectId } from "mongodb";

const uriLocal =
  "mongodb://127.0.0.1:27017/?directConnection=true&serverSelectionTimeoutMS=2000&appName=mongosh+2.3.1";

async function connectToMongo(uri) {
  const client = new MongoClient("mongodb://127.0.0.1:27017/");
  await client.connect();
  return client;
}

const setupDb = async () => {
  let client;
  let db;

  const tryConnect = async (uri) => {
    try {
      const client = await connectToMongo(uri);

      return client;
    } catch (err) {
      console.log({ error: "err", message: err });
    }
  };

  client = await tryConnect(uriLocal);

  if (!client) {
    console.error("Failed to connect to both remote and local MongoDB.");
    console.log({ error: true, message: "Couldn't connect to any MongoDB" });
  }

  db = client.db("Recipto");

  try {
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map((col) => col.name);

    if (!collectionNames.includes("ShopsWithVouchers"))
      await db.createCollection("ShopsWithVouchers");

    return db;
  } catch (err) {
    console.log({ error: err, message: "Error during DB setup" });
  }
};

async function connectToReplicaSet() {
  const db = await setupDb();
  if (!db || db.error) {
    console.log({ error: true, message: "Couldn't connect to MongoDB" });
  }

  async function loadCollection(collectionName) {
    try {
      const collection = db.collection(collectionName);
      const result = await collection.find({}).toArray();

      if (result.length > 0) {
        return {
          flag: true,
          message: "Data loaded successfully",
          data: result,
        };
      } else {
        return { flag: false, message: "No data found" };
      }
    } catch (e) {
      return { flag: false, message: e.message };
    }
  }

  async function insertData(collectionName, data) {
    try {
      const collection = db.collection(collectionName);
      const options = { ordered: true };
      let result;
      if (Array.isArray(data) && data.length > 1) {
        result = await collection.insertMany(data, options);
      } else {
        result = await collection.insertOne(data);
      }

      if (result.acknowledged) {
        return {
          flag: true,
          message: "Data inserted successfully",
          insertedCount: result.insertedCount || 1,
        };
      } else {
        return { flag: false, message: "Couldn't insert data" };
      }
    } catch (e) {
      return { flag: false, message: e.message };
    }
  }

  return {
    insertData,
    loadCollection,
  };
}

export { connectToReplicaSet };
