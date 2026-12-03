import { IMiddleware } from './middleware.interface.js';
import { Request, Response, NextFunction } from 'express';
import { BadRequestError } from '../../shared/errors/index.js';
import { CITY_LOCATIONS } from '../../constants/index.js';

const NAMES = Object.keys(CITY_LOCATIONS);

export function validateCityNameParam(paramName: string): IMiddleware {
  return {
    execute(req: Request, _res: Response, next: NextFunction): void {
      const value = req.params[paramName];
      if (typeof value !== 'string' || !NAMES.includes(value)) {
        return next(new BadRequestError(`City ${String(value)} is not valid`));
      }

      return next();
    },
  };
}
