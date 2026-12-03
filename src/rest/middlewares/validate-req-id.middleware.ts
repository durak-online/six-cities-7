import { IMiddleware } from './middleware.interface.js';
import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { BadRequestError } from '../../shared/errors/index.js';

export function validateObjectIdParam(paramName: string): IMiddleware {
  return {
    execute(req: Request, _res: Response, next: NextFunction): void {
      const value = req.params[paramName];
      if (typeof value !== 'string' || !Types.ObjectId.isValid(value)) {
        return next(new BadRequestError(`Id ${String(value)} is not valid`));
      }

      return next();
    },
  };
}
