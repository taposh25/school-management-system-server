const express = require('express');
const { MongoClient, ServerApiVersion } = require('mongodb');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// middleware
app.use(cors());
app.use(express.json());

// MongoDB URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.aa4hy5v.mongodb.net/?appName=Cluster0`;

// Mongo Client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();

    const db = client.db("school_management_system");
    const studentsCollection = db.collection("students");

    // GET students
    app.get('/students', async (req, res) => {
      const result = await studentsCollection.find().toArray();
      res.send(result);
    });

    // POST student
    app.post('/students', async (req, res) => {
      const newStudent = req.body;
      const result = await studentsCollection.insertOne(newStudent);
      res.send(result);
    });


app.get("/students/search", async (req, res) => {
  const queryText = req.query.q;

  if (!queryText || queryText.length < 2) {
    return res.send([]);
  }

  const query = {
    studentName: { $regex: queryText, $options: "i" }
  };

  const projection = {
    studentName: 1,
    class: 1,
    fatherName: 1,
    motherName: 1,
    guardianContact: 1
  };

  const result = await studentsCollection
    .find(query)
    .project(projection)
    .limit(10)
    .toArray();

  res.send(result);
});



    // Connection test
    await client.db("admin").command({ ping: 1 });
    console.log("✅ MongoDB connected successfully");

  } catch (error) {
    console.error(error);
  }
}

run();

app.get('/', (req, res) => {
  res.send('School management system!');
});

app.listen(port, () => {
  console.log(` Server running on port ${port}`);
});
