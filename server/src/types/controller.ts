import type { Request, Response, NextFunction, ErrorRequestHandler } from "express";

export type Controller=(
    req: Request,
    res: Response,
    next: NextFunction
)=> void | Promise<Response | void>;
