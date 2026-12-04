import { inject, injectable } from 'inversify';
import { IMiddleware } from './middleware.interface.js';
import { Request, Response, NextFunction } from 'express';
import { Component } from '../../types/index.js';
import { IUserService } from '../../modules/user/index.js';
import { UnauthorizedError } from '../../shared/errors/index.js';

// заглушка для ID юзера, пока нет JWT
const USER_MOCK_ID = '507f1f77bcf86cd799439011';

@injectable()
export class AuthMiddleware implements IMiddleware {
  constructor(
    @inject(Component.IUserService) private readonly userService: IUserService,
  ) {
  }

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const user = await this.userService.findById(USER_MOCK_ID);
    if (!user) {
      return next(new UnauthorizedError());
    }

    req.user = user;
    return next();
  }
}
