import { OfferDocument } from './offer.entity.js';
import { CreateOfferDto, UpdateOfferDto } from './dto/index.js';
import { TCity } from '../../types/index.js';

export interface IOfferService {
  create(dto: CreateOfferDto, authorId: string): Promise<OfferDocument>;
  findById(id: string): Promise<OfferDocument | null>;
  findByIds(ids: string[]): Promise<OfferDocument[]>
  delete(offer: OfferDocument,): Promise<void>;
  updateRatingAndCommentsCount(offerId: string): Promise<void>;
  update(offer: OfferDocument, dto: UpdateOfferDto): Promise<OfferDocument>;
  findAll(limit?: number): Promise<OfferDocument[]>;
  findPremiumByCity(city: TCity): Promise<OfferDocument[]>;
}
