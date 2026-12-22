import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import env from "./config/env.js";
import cookieParser from "cookie-parser";
import { globalRateLimiter, authRateLimiter } from "./config/rateLimit.js";
const app = express();

app.use(morgan(env.MORGAN_STATUS || "dev"));
app.use(helmet({
    hidePoweredBy: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(globalRateLimiter);


app.listen(env.PORT || 3000, () => {
    console.log(`Server is running on port ${env.PORT || 3000}`)
});

