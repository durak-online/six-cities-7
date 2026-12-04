import { Request, Response, NextFunction } from 'express';
import { IMiddleware } from './middleware.interface.js';
import { BadRequestError, NotFoundError } from '../../shared/errors/index.js';
import { DocumentCache } from '../../shared/database/index.js';

export interface IEntityService<T> {
  findById(id: string): Promise<T | null>;
}

export interface ILoaderOptions {
  paramName: string;
  entityName: string;
  ttlMs?: number;
}

export interface IDocumentLoader<T> {
  middleware: IMiddleware;
  get: (id: string) => T;
  invalidate: (id: string) => void;
}

export function attachDocumentMiddleware<T>(
  service: IEntityService<T>,
  options: ILoaderOptions,
): IDocumentLoader<T> {
  const cache = new DocumentCache<T>(
    (id) => service.findById(id),
    { ttlMs: options.ttlMs },
  );

  const middleware: IMiddleware = {
    async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
      const id = req.params[options.paramName];
      if (typeof id !== 'string') {
        return next(new BadRequestError(`Missing ${options.entityName} param`));
      }

      const doc = await cache.get(id);
      if (!doc) {
        return next(new NotFoundError(`${options.entityName} with id ${id} not found`));
      }

      return next();
    },
  };

  return {
    middleware,
    get: (id: string): T => {
      const doc = cache.peek(id);
      if (!doc) {
        throw new Error(
          `Document "${options.entityName}" (id: ${id}) is not in cache. ` +
          'Did you forget to apply loader.middleware to the route?',
        );
      }
      return doc;
    },
    invalidate: (id: string) => cache.invalidate(id),
  };
}
