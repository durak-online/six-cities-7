import { Router, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { inject, injectable } from 'inversify';
import {
  IOfferService,
  mapOfferToDetailResponse,
  mapOfferToPreviewResponse,
  OfferDocument
} from '../../modules/offer/index.js';
import { CreateOfferDto, UpdateOfferDto } from '../../modules/offer/index.js';
import { Component, TCity } from '../../types/index.js';
import { BaseController } from './base-controller.js';
import { IUserService, UserDocument } from '../../modules/user/index.js';
import {
  validateObjectIdParam,
  validateCityNameParam,
  validateDto,
  attachDocumentMiddleware,
  ownsDocumentMiddleware,
  AuthMiddleware, IDocumentLoader
} from '../middlewares/index.js';
import { requireAuth } from '../middlewares/require-auth.middleware.js';
import { BadRequestError } from '../../shared/errors/index.js';

@injectable()
export class OfferController extends BaseController {
  public override path = '/offers';

  constructor(
    @inject(Component.IOfferService) private readonly offerService: IOfferService,
    @inject(Component.IUserService) private readonly userService: IUserService,
    @inject(Component.AuthMiddleware) private readonly authMiddleware: AuthMiddleware,
  ) {
    super();
  }

  public override getRouter(): Router {
    const router = Router();

    const offerLoader = attachDocumentMiddleware<OfferDocument>(this.offerService, {
      paramName: 'offerId',
      entityName: 'Offer',
      ttlMs: 5_000,
    });
    const offerOwned = ownsDocumentMiddleware(offerLoader, {
      paramName: 'offerId',
      getOwnerId: (offer) => offer.author._id.toString(),
    });

    this.useGlobal(router, this.authMiddleware);

    router.get('/', asyncHandler(this.getMany.bind(this)));
    router.post('/',
      this.use(requireAuth, validateDto(CreateOfferDto)),
      asyncHandler(this.create.bind(this))
    );
    router.get('/favorites',
      this.use(requireAuth),
      asyncHandler(this.getFavorites.bind(this)));
    router.get('/premium/:city',
      this.use(validateCityNameParam('city')),
      asyncHandler(this.getPremiumByCity.bind(this))
    );

    router.get('/:offerId',
      this.use(validateObjectIdParam('offerId'), offerLoader.middleware),
      asyncHandler(this.getOne.bind(this, offerLoader))
    );
    router.patch('/:offerId',
      this.use(
        requireAuth,
        validateObjectIdParam('offerId'),
        offerLoader.middleware,
        offerOwned,
        validateDto(UpdateOfferDto),
      ),
      asyncHandler(this.updateOne.bind(this, offerLoader))
    );
    router.delete('/:offerId',
      this.use(
        requireAuth,
        validateObjectIdParam('offerId'),
        offerLoader.middleware,
        offerOwned
      ),
      asyncHandler(this.deleteOne.bind(this, offerLoader))
    );
    router.post('/:offerId/favorite',
      this.use(
        requireAuth,
        validateObjectIdParam('offerId'),
        offerLoader.middleware
      ),
      asyncHandler(this.postFavorite.bind(this, offerLoader))
    );
    router.delete('/:offerId/favorite',
      this.use(
        requireAuth,
        validateObjectIdParam('offerId'),
        offerLoader.middleware
      ),
      asyncHandler(this.deleteFavorite.bind(this, offerLoader))
    );

    return router;
  }

  private async getMany(
    req: Request<unknown, unknown, unknown, { limit: number }>,
    res: Response
  ): Promise<void> {
    const limit = req.query.limit ? Number(req.query.limit) : 60;
    if (!Number.isInteger(limit) || limit <= 0) {
      throw new BadRequestError('Limit must be a positive integer');
    }

    const offers = await this.offerService.findAll(limit);
    const favourites = this.getUserFavorites(req);
    this.ok(res, offers.map((o) => mapOfferToPreviewResponse(o, favourites.has(o._id.toString()))));
  }

  private async create(
    req: Request<unknown, unknown, CreateOfferDto>,
    res: Response
  ): Promise<void> {
    const user = this.getCurrentUser(req);
    const offer = await this.offerService.create(req.body, user);
    this.created(res, mapOfferToDetailResponse(offer, false));
  }

  private async getOne(
    loader: IDocumentLoader<OfferDocument>,
    req: Request<{ offerId: string }>,
    res: Response
  ): Promise<void> {
    const offer = loader.get(req.params.offerId);
    const favourites = this.getUserFavorites(req);
    this.ok(res, mapOfferToDetailResponse(offer, favourites.has(offer._id.toString())));
  }

  private async updateOne(
    loader: IDocumentLoader<OfferDocument>,
    req: Request<{ offerId: string }, unknown, UpdateOfferDto>,
    res: Response
  ): Promise<void> {
    const offer = loader.get(req.params.offerId);
    const updated = await this.offerService.update(offer, req.body);
    loader.invalidate(req.params.offerId);

    const favourites = this.getUserFavorites(req);
    this.ok(res, mapOfferToDetailResponse(updated, favourites.has(updated._id.toString())));
  }

  private async deleteOne(
    loader: IDocumentLoader<OfferDocument>,
    req: Request<{ offerId: string }>,
    res: Response
  ): Promise<void> {
    const offer = loader.get(req.params.offerId);
    await this.offerService.delete(offer);
    loader.invalidate(req.params.offerId);
    this.noContent(res);
  }

  private async getPremiumByCity(
    req: Request<{ city: TCity }>,
    res: Response
  ): Promise<void> {
    const offers = await this.offerService.findPremiumByCity(req.params.city);
    const favourites = this.getUserFavorites(req);
    this.ok(res, offers.map((o) => mapOfferToPreviewResponse(o, favourites.has(o._id.toString()))));
  }

  private async getFavorites(
    req: Request,
    res: Response
  ): Promise<void> {
    const user = this.getCurrentUser(req);
    const offers = await this.userService.getFavouriteOffers(user);
    this.ok(res, offers.map((o) => mapOfferToDetailResponse(o, true)));
  }

  private async postFavorite(
    loader: IDocumentLoader<OfferDocument>,
    req: Request<{ offerId: string }>,
    res: Response
  ): Promise<void> {
    const user = this.getCurrentUser(req);
    const offer = loader.get(req.params.offerId);
    await this.userService.setFavouriteOffer(user, offer, true);
    this.ok(res, mapOfferToDetailResponse(offer, true));
  }

  private async deleteFavorite(
    loader: IDocumentLoader<OfferDocument>,
    req: Request<{ offerId: string }>,
    res: Response
  ): Promise<void> {
    const user = this.getCurrentUser(req);
    const offer = loader.get(req.params.offerId);
    await this.userService.setFavouriteOffer(user, offer, false);
    this.ok(res, mapOfferToDetailResponse(offer, false));
  }

  private getUserFavorites(req: { user?: UserDocument }): Set<string> {
    return new Set(req.user?.favouriteOffers.map(String) ?? []);
  }
}
