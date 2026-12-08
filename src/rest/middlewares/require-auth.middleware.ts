import { IMiddleware } from './middleware.interface.js';
import { Request, Response, NextFunction } from 'express';
import { UnauthorizedError } from '../../shared/errors/index.js';

export const requireAuth: IMiddleware = {
  execute(req: Request, _res: Response, next: NextFunction): void {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }
    return next();
  },
};
