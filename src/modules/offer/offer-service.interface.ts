import { OfferDocument } from './offer.entity.js';
import { CreateOfferDto, UpdateOfferDto } from './dto/index.js';
import { TCity } from '../../types/index.js';

export interface IOfferService {
  create(dto: CreateOfferDto, authorId: string): Promise<OfferDocument>;
  findById(id: string): Promise<OfferDocument>;
  findByIds(ids: string[]): Promise<OfferDocument[]>
  deleteById(id: string, userId: string): Promise<void>;
  updateRatingAndCommentsCount(offerId: string): Promise<void>;
  updateById(id: string, dto: UpdateOfferDto, userId: string): Promise<OfferDocument>;
  findAll(limit?: number): Promise<OfferDocument[]>;
  findPremiumByCity(city: TCity): Promise<OfferDocument[]>;
}
