import { inject, injectable } from 'inversify';
import { IMiddleware } from './middleware.interface.js';
import { Request, Response, NextFunction } from 'express';
import { Component } from '../../types/index.js';
import { IUserService } from '../../modules/user/index.js';
import { JwtService } from '../../shared/jwt/index.js';
import { errors as joseErrors } from 'jose';
import { ILogger } from '../../shared/logging/index.js';

const TOKEN_ERRORS = [
  joseErrors.JWTExpired,
  joseErrors.JWSSignatureVerificationFailed,
  joseErrors.JWTInvalid,
  joseErrors.JWTClaimValidationFailed,
  joseErrors.JOSEAlgNotAllowed,
  joseErrors.JOSENotSupported,
  joseErrors.JWSInvalid,
] as const;

@injectable()
export class AuthMiddleware implements IMiddleware {
  constructor(
    @inject(Component.IUserService) private readonly userService: IUserService,
    @inject(Component.JwtService) private readonly jwtService: JwtService,
    @inject(Component.ILogger) private readonly logger: ILogger,
  ) {
    this.logger = logger.child('AuthMiddleware');
  }

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return next();
    }

    const token = header.slice('Bearer '.length);

    try {
      const payload = await this.jwtService.verify(token);
      const user = await this.userService.findById(payload.sub);

      if (user) {
        req.user = user;
      }
      return next();
    } catch (err) {
      this.logger.warn(`Verification failed: ${(err as Error).name}: ${(err as Error).message}`);
      if (TOKEN_ERRORS.some((E) => err instanceof E)) {
        return next(); // гость
      }

      return next(err);
    }
  }
}
