require ("dotenv").config();
const mongoose = require ("mongoose");
const DB = process.env.MONGODB_URL;

mongoose
.connect(DB)
.then(()=>{
    console.log(`Database Connected successfully`);
})
.catch((error)=>{
    console.log(`Error connecting to database:`, error.message);
    
})


