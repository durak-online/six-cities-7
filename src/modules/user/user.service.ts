import { inject, injectable } from 'inversify';
import { Model } from 'mongoose';
import { IUserService } from './user-service.interface.js';
import { UserDocument } from './user.entity.js';
import { CreateUserDto } from './dto/index.js';
import { asUserType, Component } from '../../types/index.js';
import { ILogger } from '../../shared/logging/index.js';
import { createSHA256 } from '../../shared/utils/index.js';
import { ConflictError, NotFoundError, UnauthorizedError } from '../../shared/errors/index.js';
import { IOfferService, OfferDocument } from '../offer/index.js';

@injectable()
export class UserService implements IUserService {
  constructor(
    @inject(Component.ILogger) private readonly logger: ILogger,
    @inject(Component.UserModel) private readonly userModel: Model<UserDocument>,
    @inject(Component.IOfferService) private readonly offerService: IOfferService,
  ) {
  }

  public async create(dto: CreateUserDto, salt: string): Promise<UserDocument> {
    const existingUser = await this.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictError(`User with email ${dto.email} already exists`);
    }

    const userData = {
      name: dto.name,
      email: dto.email,
      avatarPath: dto.avatarPath,
      password: createSHA256(dto.password, salt),
      type: asUserType(dto.userType),
    };

    const result = await this.userModel.create(userData);
    this.logger.info(`New user created: ${result.email}`);

    return result;
  }

  public async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  public async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  public async findOrCreate(dto: CreateUserDto, salt: string): Promise<UserDocument> {
    const existedUser = await this.findByEmail(dto.email);

    if (existedUser) {
      return existedUser;
    }

    return this.create(dto, salt);
  }

  public async verifyUser(email: string, password: string, salt: string): Promise<UserDocument> {
    const user = await this.findByEmail(email);

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const hashedPassword = createSHA256(password, salt);

    if (user.password !== hashedPassword) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return user;
  }

  public async getFavouriteOffers(user: UserDocument): Promise<OfferDocument[]> {
    return this.offerService.findByIds(user.favouriteOffers.map((o) => o.toString()));
  }

  public async setFavouriteOffer(user: UserDocument, offer: OfferDocument, state: boolean): Promise<OfferDocument> {
    await this.userModel.updateOne(
      { _id: user._id },
      state
        ? { $addToSet: { favouriteOffers: offer._id } }
        : { $pull: { favouriteOffers: offer._id } }
    ).exec();

    return offer;
  }

  public async updateAvatar(user: UserDocument, avatarPath: string): Promise<UserDocument> {
    const updated = await this.userModel
      .findByIdAndUpdate(
        user._id,
        { $set: { avatarPath } },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      ).exec();

    if (!updated) {
      throw new NotFoundError(`User ${user._id} not found`);
    }

    return updated;
  }
}
