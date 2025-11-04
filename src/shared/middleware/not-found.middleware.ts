import { NextFunction, Request, Response } from "express";
import { ResponseModel } from "../models/response.model";
import { StatusCodes } from '../constant/statuscode.constant';

export const NotFoundHandler = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const response: ResponseModel = {response: {data: null, message: `Not Found - ${req.originalUrl}`, error: '', status: StatusCodes.NOTFOUND}}
    return res.status(StatusCodes.NOTFOUND).json(response);
    next();
}