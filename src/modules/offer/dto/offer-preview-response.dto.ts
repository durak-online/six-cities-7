import { OfferDocument } from '../offer.entity.js';
import { isPopulatedUser } from '../../../shared/utils/index.js';

export type OfferPreviewResponseDto = {
  id: string;
  title: string;
  publishDate: Date;
  city: string;
  previewUrl: string;
  isPremium: boolean;
  isFavorite: boolean;
  housingType: string;
  price: number;
  commentsCount: number;
};

export function mapOfferToPreviewResponse(offer: OfferDocument, isFavorite: boolean): OfferPreviewResponseDto {
  const author = offer.author;

  if (!isPopulatedUser(author)) {
    throw new Error(`Author for offer ${offer._id.toString()} is not populated`);
  }

  return {
    id: offer._id.toString(),
    title: offer.title,
    publishDate: offer.publishDate,
    city: offer.city,
    previewUrl: offer.previewUrl,
    isPremium: offer.isPremium,
    isFavorite,
    housingType: offer.housingType,
    price: offer.price,
    commentsCount: offer.commentsCount,
  };
}
