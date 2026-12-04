import express, { Router, Request, Response } from 'express';
import { inject, injectable } from 'inversify';
import { BaseController } from './base-controller.js';
import { Component } from '../../types/index.js';
import { IConfig, RestSchema } from '../../config/index.js';
import asyncHandler from 'express-async-handler';
import { AuthMiddleware } from '../middlewares/index.js';
import { imageUploadMiddleware } from '../middlewares/image-upload.middleware.js';
import { BadRequestError } from '../../shared/errors/index.js';


@injectable()
export class ImageController extends BaseController {
  public override readonly path = '/img';

  constructor(
    @inject(Component.IConfig) private readonly config: IConfig<RestSchema>,
    @inject(Component.AuthMiddleware) private readonly authMiddleware: AuthMiddleware,
  ) {
    super();
  }

  public override getRouter(): Router {
    const router = Router({ mergeParams: true });

    router.use(express.static(this.config.get('UPLOAD_DIRECTORY'), {
      index: false,
      dotfiles: 'deny',
    }));

    router.post('/photos',
      this.use(this.authMiddleware, imageUploadMiddleware({
        uploadDir: this.config.get('UPLOAD_DIRECTORY'),
        folder: 'photos',
        fieldName: 'photo',
      })),
      asyncHandler(this.create.bind(this)));

    return router;
  }

  private async create(req: Request, res: Response): Promise<void> {
    if (!req.file) {
      throw new BadRequestError('Failed to upload image. File is missing.');
    }
    const filepath = `/img/photos/${req.file.filename}`;
    this.created(res, { filepath });
  }
}
