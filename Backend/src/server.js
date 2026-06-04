import express from"express";
import cors from "cors";
import dotenv from "dotenv";

import notesRoutes from "./routes/notesRoutes.js";
import { connectDB } from "./config/db.js";
import rateLimiter from "./middleware/rateLimiter.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT  || 5001;


//midlleware
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://your-project-name.vercel.app"
  ],
  credentials: true
}));
app.use(express.json()); //this middleware is used to parse the incoming JSON bodies.: req.body 
app.use(rateLimiter);


app.use((req, res, next) => {
    console.log(`Req Method: ${req.method}\nReq URL: ${req.url}`);
    next();
})

app.use("/api/notes", notesRoutes);

 connectDB().then(() => {
app.listen(PORT, () => {
    console.log("Server is running on port ", PORT);
}) 
}) ;

 