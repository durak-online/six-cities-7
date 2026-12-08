import { UserDocument } from './user.entity.js';
import { CreateUserDto } from './dto/index.js';
import { OfferDocument } from '../offer/index.js';

export interface IUserService {
  create(dto: CreateUserDto, salt: string): Promise<UserDocument>;
  findById(id: string): Promise<UserDocument | null>;
  findByEmail(email: string): Promise<UserDocument | null>;
  findOrCreate(dto: CreateUserDto, salt: string): Promise<UserDocument>;
  verifyUser(email: string, password: string, salt: string): Promise<UserDocument>;
  getFavouriteOffers(user: UserDocument): Promise<OfferDocument[]>;
  setFavouriteOffer(user: UserDocument, offer: OfferDocument, state: boolean): Promise<OfferDocument>;
  updateAvatar(user: UserDocument, avatarUrl: string): Promise<UserDocument>;
}
