import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
const app = express();

app.use(morgan("combined"));
app.use(helmet({
    hidePoweredBy: true,
}));

app.use(cors());

