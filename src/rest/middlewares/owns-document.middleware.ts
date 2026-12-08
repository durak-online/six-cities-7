import { IDocumentLoader } from './attach-document.middleware.js';
import { IMiddleware } from './middleware.interface.js';
import { Request, Response, NextFunction } from 'express';
import { BadRequestError, ForbiddenError, UnauthorizedError } from '../../shared/errors/index.js';

export interface IOwnerCheckOptions<T> {
  paramName: string;
  getOwnerId: (doc: T) => string;
}

export function ownsDocumentMiddleware<T>(
  loader: IDocumentLoader<T>,
  options: IOwnerCheckOptions<T>,
): IMiddleware {
  return {
    execute(req: Request, _res: Response, next: NextFunction): void {
      const id = req.params[options.paramName];
      if (typeof id !== 'string') {
        return next(new BadRequestError(`Missing "${options.paramName}" param`));
      }

      if (!req.user) {
        return next (new UnauthorizedError());
      }

      const doc = loader.get(id);
      if (options.getOwnerId(doc) !== req.user._id.toString()) {
        return next(new ForbiddenError('You do not have permission to modify this resource'));
      }
      return next();
    },
  };
}
