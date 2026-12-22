import express from "express";
import helmet from "helmet";
import cors from "cors";
const app = express();

app.use(helmet({
    hidePoweredBy: true,
}));

app.use(cors());

