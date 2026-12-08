import { Router, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { inject, injectable } from 'inversify';
import { BaseController } from './base-controller.js';
import { Component } from '../../types/index.js';
import { ICommentService, CreateCommentDto, mapCommentToResponse } from '../../modules/comment/index.js';
import { validateObjectIdParam, validateDto, AuthMiddleware } from '../middlewares/index.js';
import { requireAuth } from '../middlewares/require-auth.middleware.js';

@injectable()
export class CommentController extends BaseController {
  public override readonly path = '/offers/:offerId/comments';

  constructor(
    @inject(Component.ICommentService) private readonly commentService: ICommentService,
    @inject(Component.AuthMiddleware) private readonly authMiddleware: AuthMiddleware,
  ) {
    super();
  }

  public override getRouter(): Router {
    const router = Router({ mergeParams: true });

    this.useGlobal(router, validateObjectIdParam('offerId'));

    router.get('/', asyncHandler(this.getMany.bind(this)));
    router.post('/',
      this.use(this.authMiddleware, requireAuth, validateDto(CreateCommentDto)),
      asyncHandler(this.create.bind(this))
    );

    return router;
  }

  private async getMany(
    req: Request<{ offerId: string }>,
    res: Response
  ): Promise<void> {
    const comments = await this.commentService.findByOfferId(req.params.offerId);
    const responseData = comments.map(mapCommentToResponse);
    this.ok(res, responseData);
  }

  private async create(
    req: Request<{ offerId: string }, unknown, CreateCommentDto>,
    res: Response
  ): Promise<void> {
    const user = this.getCurrentUser(req);
    const comment = await this.commentService.create(req.body, req.params.offerId, user._id.toString());
    this.created(res, mapCommentToResponse(comment));
  }
}
