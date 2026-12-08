import { Router, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { inject, injectable } from 'inversify';
import { BaseController } from './base-controller.js';
import { Component } from '../../types/index.js';
import { IUserService, LoginUserDto } from '../../modules/user/index.js';
import { IConfig, RestSchema } from '../../config/index.js';
import { CreateUserDto, mapUserToResponse } from '../../modules/user/index.js';
import { BadRequestError, ConflictError } from '../../shared/errors/index.js';
import { AuthMiddleware, validateDto } from '../middlewares/index.js';
import { imageUploadMiddleware } from '../middlewares/image-upload.middleware.js';
import { requireAuth } from '../middlewares/require-auth.middleware.js';
import { JwtService } from '../../shared/jwt/index.js';

@injectable()
export class UserController extends BaseController {
  public override readonly path = '/users';

  constructor(
    @inject(Component.IUserService) private readonly userService: IUserService,
    @inject(Component.IConfig) private readonly config: IConfig<RestSchema>,
    @inject(Component.AuthMiddleware) private readonly authMiddleware: AuthMiddleware,
    @inject(Component.JwtService) private readonly jwtService: JwtService,
  ) {
    super();
  }

  public override getRouter(): Router {
    const router = Router();

    const authRequired = [
      this.authMiddleware, requireAuth
    ];

    router.post('/',
      this.use(this.authMiddleware, validateDto(CreateUserDto)),
      asyncHandler(this.register.bind(this))
    );
    router.post('/login',
      this.use(validateDto(LoginUserDto)),
      asyncHandler(this.login.bind(this))
    );

    router.get('/me',
      this.use(...authRequired),
      asyncHandler(this.getMe.bind(this))
    );
    router.post(
      '/me/avatar',
      this.use(...authRequired, imageUploadMiddleware({
        uploadDir: this.config.get('UPLOAD_DIRECTORY'),
        folder: 'avatars',
        fieldName: 'avatar',
      })),
      asyncHandler(this.uploadAvatar.bind(this)),
    );

    return router;
  }

  private async register(
    req: Request<unknown, unknown, CreateUserDto>,
    res: Response
  ): Promise<void> {
    if (req.user) {
      throw new ConflictError('You are already a registered user');
    }

    const salt = this.config.get('SALT');

    const user = await this.userService.create(req.body, salt);
    this.created(res, mapUserToResponse(user));
  }

  private async login(
    req: Request<unknown, unknown, LoginUserDto>,
    res: Response
  ): Promise<void> {
    const salt = this.config.get('SALT');
    const user = await this.userService.verifyUser(req.body.email, req.body.password, salt);
    const token = await this.jwtService.sign(user._id.toString());
    this.ok(res, { token });
  }

  private async getMe(
    req: Request,
    res: Response
  ): Promise<void> {
    const user = this.getCurrentUser(req);
    this.ok(res, mapUserToResponse(user));
  }

  private async uploadAvatar(req: Request, res: Response): Promise<void> {
    if (!req.file) {
      throw new BadRequestError('Avatar file is required (form field "avatar")');
    }

    const user = this.getCurrentUser(req);
    const relativeUrl = `/img/avatars/${req.file.filename}`;
    const updatedUser = await this.userService.updateAvatar(user, relativeUrl);
    this.ok(res, mapUserToResponse(updatedUser));
  }
}
