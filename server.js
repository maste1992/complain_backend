const express = require('express');
const connectDB = require('./config/db');
const app = express();
const PORT = process.env.PORT || 5000;
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv=require('dotenv');
const path = require('path'); // <-- Add this line

dotenv.config();
app.use(cors());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // <-- Uncomment this line

 // Connect to the database
connectDB();
// routes 
app.use("/api/auth", require('./routes/auth'));

app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));

app.get("/", (req, res) => {
  res.send("Backend API is running 🚀");
});

// listen the port
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})