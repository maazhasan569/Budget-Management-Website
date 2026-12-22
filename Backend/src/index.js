import connectDb from "./db/index.js";
import app from "./app.js";
import dotenv from "dotenv"
import { ExpenseTracker } from "./service/expense.service.js";


dotenv.config({
    path : "./.env"
})

const port = process.env.PORT || 8000
connectDb()
.then(() => {
    app.on("error" , (err) => {
        console.log(`After server connection established Db crashed , Err :${err}`)
    })
    app.listen(port , () => {
        console.log(`App runnig on port ${port}`)
    })
})

