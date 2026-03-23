import express from "express"
import dbConnect from "./config/db.js";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.route.js";
import dotenv from 'dotenv'
dotenv.config()

const app = express()
const PORT = process.env.PORT ||  3000;


// Middleware
app.use(express.json())
app.use(cookieParser())


app.use('/api/auth',authRouter)

dbConnect()
app.listen(PORT, () => {
    console.log(`Server is running in PORT ${PORT}`);
})