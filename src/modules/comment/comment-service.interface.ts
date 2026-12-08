import { CommentDocument } from './comment.entity.js';
import { CreateCommentDto } from './dto/index.js';
import { OfferDocument } from '../offer/index.js';
import { UserDocument } from '../user/index.js';

export interface ICommentService {
  create(dto: CreateCommentDto, offer: OfferDocument, author: UserDocument): Promise<CommentDocument>;
  findByOffer(offer: OfferDocument): Promise<CommentDocument[]>;
}
