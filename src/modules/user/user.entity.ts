import { Schema, model, Document, Types } from 'mongoose';
import { USER_TYPES } from '../../constants/index.js';
import { TUser } from '../../types/index.js';
import { createSHA256 } from '../../shared/utils/index.js';

export interface UserDocument extends Omit<TUser, 'favouriteOffers'>, Document {
  favouriteOffers: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;

  setPassword(password: string, salt: string): void;

  getPassword(): string;
}

const userSchema = new Schema<UserDocument>(
  {
    name: {
      type: String,
      required: true,
      minlength: [1, 'Name must be at least 1 character'],
      maxlength: [15, 'Name must be at most 15 characters'],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    avatarPath: {
      type: String,
      default: '/img/avatars/default.png',
      match: [/\.(jpe?g|png)$/i, 'Avatar must be a .jpg or .png image'],
    },
    password: { type: String, required: true },
    type: { type: String, required: true, enum: [...USER_TYPES] },
    favouriteOffers: { type: [Schema.Types.ObjectId], ref: 'Offer', default: [] },
  },
  {
    timestamps: true,
    collection: 'users',
  }
);

userSchema.methods.setPassword = function (this: UserDocument, password: string, salt: string): void {
  this.password = createSHA256(password, salt);
};

userSchema.methods.getPassword = function (this: UserDocument): string {
  return this.password;
};

export const UserModel = model<UserDocument>('User', userSchema);
