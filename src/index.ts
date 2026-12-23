import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import env from "./config/env.js";
import cookieParser from "cookie-parser";
import { globalRateLimiter } from "./config/rateLimit.js";
import { ZodError } from "zod";
import type { Request, Response, NextFunction } from "express";
import authRoutes from "./routes/AuthRoutes.js";
import employeeRoutes from "./routes/EmployeeRoutes.js";
import productRoutes from "./routes/ProductRoutes.js";
import stockRoutes from "./routes/StockRoutes.js";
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


app.use("/auth", authRoutes);
app.use("/employees", employeeRoutes);
app.use("/products", productRoutes);
app.use("/stock", stockRoutes);

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: err.issues });
    }
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
});

app.listen(env.PORT || 3000, () => {
    console.log(`Server is running on port ${env.PORT || 3000}`)
});

