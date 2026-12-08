import { RequestHandler, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { IMiddleware } from '../middlewares/index.js';
import { UserDocument } from '../../modules/user/index.js';
import { UnauthorizedError } from '../../shared/errors/index.js';

export abstract class BaseController {
  public abstract readonly path: string;

  public abstract getRouter(): Router;

  protected ok<T>(res: Response, data: T): void {
    res.status(StatusCodes.OK).json(data);
  }

  protected created<T>(res: Response, data: T): void {
    res.status(StatusCodes.CREATED).json(data);
  }

  protected noContent(res: Response): void {
    res.status(StatusCodes.NO_CONTENT).send();
  }

  protected use(...middlewares: IMiddleware[]): RequestHandler[] {
    return middlewares.map(
      (mw): RequestHandler =>
        (req, res, next): void => {
          Promise.resolve(mw.execute(req, res, next)).catch(next);
        }
    );
  }

  protected useGlobal(router: Router, ...middlewares: IMiddleware[]): void {
    if (middlewares.length === 0) {
      return;
    }
    router.use(...this.use(...middlewares));
  }

  protected getCurrentUser(req: { user?: UserDocument }): UserDocument {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    return req.user;
  }
}
