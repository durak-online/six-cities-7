import { Router, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { inject, injectable } from 'inversify';
import { IOfferService } from '../../modules/offer/index.js';
import { CreateOfferDto, UpdateOfferDto } from '../../modules/offer/index.js';
import { Component, TCity } from '../../types/index.js';
import { plainToInstance } from 'class-transformer';
import { BaseController } from './base-controller.js';
import { mapOfferToResponse } from '../../modules/offer/dto/offer-response.dto.js';
import { IUserService } from '../../modules/user/index.js';
import { validateObjectIdParam } from '../middlewares/index.js';
import { validateCityNameParam } from '../middlewares/validate-city-name.middleware.js';

@injectable()
export class OfferController extends BaseController {
  public override path = '/offers';

  // заглушка для ID юзера, пока нет JWT
  private mockUserId = '507f1f77bcf86cd799439011';

  constructor(
    @inject(Component.IOfferService) private readonly offerService: IOfferService,
    @inject(Component.IUserService) private readonly userService: IUserService,
  ) {
    super();
  }

  public override getRouter(): Router {
    const router = Router();

    router.get('/', asyncHandler(this.getMany.bind(this)));
    router.post('/', asyncHandler(this.create.bind(this)));
    router.get('/favorites', asyncHandler(this.getFavorites.bind(this)));
    router.get('/premium/:city',
      this.use(validateCityNameParam('city')),
      asyncHandler(this.getPremiumByCity.bind(this))
    );

    router.get('/:offerId',
      this.use(validateObjectIdParam('offerId')),
      asyncHandler(this.getOne.bind(this))
    );
    router.patch('/:offerId',
      this.use(validateObjectIdParam('offerId')),
      asyncHandler(this.updateOne.bind(this))
    );
    router.delete('/:offerId',
      this.use(validateObjectIdParam('offerId')),
      asyncHandler(this.deleteOne.bind(this))
    );
    router.post('/:offerId/favorite',
      this.use(validateObjectIdParam('offerId')),
      asyncHandler(this.postFavorite.bind(this))
    );
    router.delete('/:offerId/favorite',
      this.use(validateObjectIdParam('offerId')),
      asyncHandler(this.deleteFavorite.bind(this))
    );

    return router;
  }

  private async getMany(
    req: Request<unknown, unknown, unknown, { limit: number }>,
    res: Response
  ): Promise<void> {
    const limit = req.query.limit ? Number(req.query.limit) : 60;
    const offers = await this.offerService.findAll(limit);

    const user = await this.userService.findById(this.mockUserId);
    const favourites = new Set(user?.favouriteOffers ?? []);

    this.ok(res, offers.map((o) => mapOfferToResponse(o, favourites.has(o._id))));
  }

  private async create(
    req: Request<unknown, unknown, CreateOfferDto>,
    res: Response
  ): Promise<void> {
    const dto = plainToInstance(CreateOfferDto, req.body);

    const offer = await this.offerService.create(dto, this.mockUserId);
    this.created(res, mapOfferToResponse(offer, false));
  }

  private async getOne(
    req: Request<{ offerId: string }>,
    res: Response
  ): Promise<void> {
    const offer = await this.offerService.findById(req.params.offerId);

    const user = await this.userService.findById(this.mockUserId);
    const favourites = new Set(user?.favouriteOffers ?? []);

    this.ok(res, mapOfferToResponse(offer, favourites.has(offer._id)));
  }

  private async updateOne(
    req: Request<{ offerId: string }, unknown, UpdateOfferDto>,
    res: Response
  ): Promise<void> {
    const dto = plainToInstance(CreateOfferDto, req.body);

    const offer = await this.offerService.updateById(req.params.offerId, dto, this.mockUserId);

    const user = await this.userService.findById(this.mockUserId);
    const favourites = new Set(user?.favouriteOffers ?? []);

    this.ok(res, mapOfferToResponse(offer, favourites.has(offer._id)));
  }

  private async deleteOne(
    req: Request<{ offerId: string }>,
    res: Response
  ): Promise<void> {
    await this.offerService.deleteById(req.params.offerId, this.mockUserId);

    this.noContent(res);
  }

  private async getPremiumByCity(
    req: Request<{ city: TCity }>,
    res: Response
  ): Promise<void> {
    const offers = await this.offerService.findPremiumByCity(req.params.city);

    const user = await this.userService.findById(this.mockUserId);
    const favourites = new Set(user?.favouriteOffers ?? []);

    this.ok(res, offers.map((o) => mapOfferToResponse(o, favourites.has(o._id))));
  }

  private async getFavorites(
    _req: Request,
    res: Response
  ): Promise<void> {
    const offers = await this.userService.getFavouriteOffers(this.mockUserId);
    this.ok(res, offers.map((o) => mapOfferToResponse(o, true)));
  }

  private async postFavorite(
    req: Request<{ offerId: string }>,
    res: Response
  ): Promise<void> {
    const offer = await this.userService.setFavouriteOffer(this.mockUserId, req.params.offerId, true);
    this.ok(res, mapOfferToResponse(offer, true));
  }

  private async deleteFavorite(
    req: Request<{ offerId: string }>,
    res: Response
  ): Promise<void> {
    const offer = await this.userService.setFavouriteOffer(this.mockUserId, req.params.offerId, false);
    this.ok(res, mapOfferToResponse(offer, false));
  }
}
