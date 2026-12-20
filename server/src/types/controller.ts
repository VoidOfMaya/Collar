import type { Request, Response, NextFunction } from "express";

export type Controller=(
    req: Request,
    res: Response,
    next: NextFunction
)=> void | Promise<Response | void>;