import { Request, Response, NextFunction } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { BadRequestError } from '../../shared/errors/index.js';
import { IMiddleware } from './middleware.interface.js';

export function validateDto<T extends object>(dtoClass: new () => T): IMiddleware {
  return {
    async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
      const dtoInstance = plainToInstance(dtoClass, req.body);

      const errors = await validate(dtoInstance, {
        whitelist: true,
        forbidNonWhitelisted: true,
      });

      if (errors.length > 0) {
        const messages = flattenValidationErrors(errors);
        return next(new BadRequestError(`Validation error: ${messages.join(', ')}`));
      }

      req.body = dtoInstance;
      return next();
    }
  };
}

function flattenValidationErrors(errors: ValidationError[]): string[] {
  return errors.flatMap((error) => {
    const own = error.constraints ? Object.values(error.constraints) : [];
    const children = error.children?.length ? flattenValidationErrors(error.children) : [];
    return [...own, ...children];
  });
}
