import { inject, injectable } from 'inversify';
import { Model } from 'mongoose';
import { ICommentService } from './comment-service.interface.js';
import { CommentDocument } from './comment.entity.js';
import { CreateCommentDto } from './dto/index.js';
import { Component } from '../../types/index.js';
import { ILogger } from '../../shared/logging/index.js';
import { IOfferService, OfferDocument } from '../offer/index.js';
import { UserDocument } from '../user/index.js';

@injectable()
export class CommentService implements ICommentService {
  constructor(
    @inject(Component.ILogger) private readonly logger: ILogger,
    @inject(Component.CommentModel) private readonly commentModel: Model<CommentDocument>,
    @inject(Component.IOfferService) private readonly offerService: IOfferService,
  ) {
  }

  public async create(dto: CreateCommentDto, offer: OfferDocument, author: UserDocument): Promise<CommentDocument> {
    const commentData = {
      ...dto,
      offerId: offer._id,
      author: author._id,
      publishDate: new Date(),
    };

    const result = await this.commentModel.create(commentData);
    await result.populate('author');
    this.logger.info(`Comment created for offer: ${offer._id}`);

    await this.offerService.updateRatingAndCommentsCount(offer);

    return result;
  }

  public async findByOffer(offer: OfferDocument): Promise<CommentDocument[]> {
    return this.commentModel
      .find({ offerId: offer._id })
      .sort({ publishDate: -1 })
      .limit(50)
      .populate('author')
      .exec();
  }
}
