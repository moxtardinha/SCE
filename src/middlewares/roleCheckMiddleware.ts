import type { Request, Response, NextFunction } from "express";


export async function RoleCheckMiddleware(req: Request, res: Response, next: NextFunction) {
    if (res.locals.user?.role !== "ADMIN") {
        return res.status(403).json({ message: "Acess Denied" })
    }
    
    
    next();
}