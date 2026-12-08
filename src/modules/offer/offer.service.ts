import { inject, injectable } from 'inversify';
import { Model, Types } from 'mongoose';
import { IOfferService } from './offer-service.interface.js';
import { OfferDocument } from './offer.entity.js';
import { CreateOfferDto, UpdateOfferDto } from './dto/index.js';
import { Component, TCity } from '../../types/index.js';
import { ILogger } from '../../shared/logging/index.js';
import { CommentDocument } from '../comment/index.js';
import { NotFoundError } from '../../shared/errors/index.js';
import { UserDocument } from '../user/index.js';

@injectable()
export class OfferService implements IOfferService {
  constructor(
    @inject(Component.ILogger) private readonly logger: ILogger,
    @inject(Component.OfferModel) private readonly offerModel: Model<OfferDocument>,
    @inject(Component.CommentModel) private readonly commentModel: Model<CommentDocument>
  ) {
  }

  public async create(dto: CreateOfferDto, author: UserDocument): Promise<OfferDocument> {
    const offerData = {
      ...dto,
      author: author._id,
      publishDate: new Date(),
      commentsCount: 0,
      rating: 1, // рейтинг по умолчанию для нового предложения? (странно ставить какой-то рейтинг без отзывов, но по ТЗ рейтинг обязателен)
    };

    const result = await this.offerModel.create(offerData);
    await result.populate('author');
    this.logger.info(`New offer created: ${result.title} (${result.city})`);

    return result;
  }

  public async findById(id: string): Promise<OfferDocument | null> {
    return await this.offerModel
      .findById(id)
      .populate('author')
      .exec();
  }

  public async findByIds(ids: string[]): Promise<OfferDocument[]> {
    if (ids.length === 0) {
      return [];
    }
    return this.offerModel
      .find({ _id: { $in: ids.map((id) => new Types.ObjectId(id)) } })
      .populate('author')
      .exec();
  }

  public async delete(offer: OfferDocument): Promise<void> {
    await this.commentModel.deleteMany({ offerId: offer._id }).exec();
    await this.offerModel.findByIdAndDelete(offer._id).exec();
    this.logger.info(`Offer and its comments deleted: ${offer._id}`);
  }

  public async updateRatingAndCommentsCount(offer: OfferDocument): Promise<void> {
    const comments = await this.commentModel
      .find({ offerId: offer._id })
      .exec();
    const commentsCount = comments.length;

    const averageRating = commentsCount > 0
      ? comments.reduce((sum, comment) => sum + comment.rating, 0) / commentsCount
      : 1;

    await this.offerModel.findByIdAndUpdate(
      offer._id,
      {
        commentsCount,
        rating: Number(averageRating.toFixed(1)),
      },
      {
        runValidators: true,
      }
    ).exec();
  }

  public async update(offer: OfferDocument, dto: UpdateOfferDto): Promise<OfferDocument> {
    const updatedOffer = await this.offerModel
      .findByIdAndUpdate(
        offer._id,
        dto,
        {
          returnDocument: 'after',
          runValidators: true,
        })
      .populate('author')
      .exec();

    if (!updatedOffer) {
      throw new NotFoundError(`Offer with id ${offer._id} not found`);
    }

    return updatedOffer;
  }

  public async findAll(limit = 60): Promise<OfferDocument[]> {
    return this.offerModel
      .find()
      .sort({ publishDate: -1 })
      .limit(limit)
      .populate('author')
      .exec();
  }

  public async findPremiumByCity(city: TCity): Promise<OfferDocument[]> {
    return this.offerModel
      .find({ city, isPremium: true })
      .sort({ publishDate: -1 })
      .limit(3)
      .populate('author')
      .exec();
  }
}
