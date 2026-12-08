import { Router, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { inject, injectable } from 'inversify';
import { BaseController } from './base-controller.js';
import { Component } from '../../types/index.js';
import { ICommentService, CreateCommentDto, mapCommentToResponse } from '../../modules/comment/index.js';
import {
  validateObjectIdParam,
  validateDto,
  AuthMiddleware,
  attachDocumentMiddleware,
  IDocumentLoader
} from '../middlewares/index.js';
import { requireAuth } from '../middlewares/require-auth.middleware.js';
import { IOfferService, OfferDocument } from '../../modules/offer/index.js';

@injectable()
export class CommentController extends BaseController {
  public override readonly path = '/offers/:offerId/comments';

  constructor(
    @inject(Component.ICommentService) private readonly commentService: ICommentService,
    @inject(Component.AuthMiddleware) private readonly authMiddleware: AuthMiddleware,
    @inject(Component.IOfferService) private readonly offerService: IOfferService,
  ) {
    super();
  }

  public override getRouter(): Router {
    const router = Router({ mergeParams: true });

    const offerLoader = attachDocumentMiddleware<OfferDocument>(this.offerService, {
      paramName: 'offerId',
      entityName: 'Offer',
      ttlMs: 5_000,
    });

    this.useGlobal(router,
      validateObjectIdParam('offerId'),
      offerLoader.middleware
    );

    router.get('/', asyncHandler(this.getMany.bind(this, offerLoader)));
    router.post('/',
      this.use(
        this.authMiddleware,
        requireAuth,
        validateDto(CreateCommentDto)
      ),
      asyncHandler(this.create.bind(this, offerLoader))
    );

    return router;
  }

  private async getMany(
    loader: IDocumentLoader<OfferDocument>,
    req: Request<{ offerId: string }>,
    res: Response
  ): Promise<void> {
    const offer = loader.get(req.params.offerId);
    const comments = await this.commentService.findByOffer(offer);
    const responseData = comments.map(mapCommentToResponse);
    this.ok(res, responseData);
  }

  private async create(
    loader: IDocumentLoader<OfferDocument>,
    req: Request<{ offerId: string }, unknown, CreateCommentDto>,
    res: Response
  ): Promise<void> {
    const offer = loader.get(req.params.offerId);
    const user = this.getCurrentUser(req);
    const comment = await this.commentService.create(req.body, offer, user);
    this.created(res, mapCommentToResponse(comment));
  }
}
