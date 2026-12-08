import { Schema, model, Document, Types, PopulatedDoc } from 'mongoose';
import { TOffer } from '../../types/index.js';
import { CITY_LOCATIONS, CONVENIENCES, HOUSING_TYPES } from '../../constants/index.js';
import { UserDocument } from '../user/index.js';

export interface OfferDocument extends Omit<TOffer, 'author'>, Document {
  author: PopulatedDoc<UserDocument, Types.ObjectId>;
  createdAt: Date;
  updatedAt: Date;
}

const offerSchema = new Schema<OfferDocument>(
  {
    title: {
      type: String,
      required: true,
      minlength: [10, 'Title must be at least 10 characters'],
      maxlength: [100, 'Title must be at most 100 characters'],
    },
    description: {
      type: String,
      required: true,
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [1024, 'Description must be at most 1024 characters'],
    },
    publishDate: { type: Date, required: true },
    city: { type: String, required: true, enum: Object.keys(CITY_LOCATIONS) },
    previewUrl: { type: String, required: true },
    photoUrls: {
      type: [String],
      required: true,
      validate: {
        validator: (v: string[]) => v.length === 6,
        message: 'photoUrls must contain exactly 6 photos',
      },
    },
    isPremium: { type: Boolean, required: true },
    rating: {
      type: Number,
      required: true,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating must be at most 5'],
      validate: {
        validator: (v: number) => Math.round(v * 10) / 10 === v,
        message: 'Rating must have at most 1 decimal place',
      },
    },
    housingType: { type: String, required: true, enum: [...HOUSING_TYPES] },
    roomsCount: {
      type: Number,
      required: true,
      min: [1, 'Rooms count must be at least 1'],
      max: [8, 'Rooms count must be at most 8'],
    },
    guestsCount: {
      type: Number,
      required: true,
      min: [1, 'Guests count must be at least 1'],
      max: [10, 'Guests count must be at most 10'],
    },
    price: {
      type: Number,
      required: true,
      min: [100, 'Price must be at least 100'],
      max: [100_000, 'Price must be at most 100 000'],
    },
    conveniences: {
      type: [String],
      required: true,
      enum: [...CONVENIENCES],
      validate: {
        validator: (v: string[]) => v.length >= 1,
        message: 'conveniences must contain at least one item',
      },
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    commentsCount: {
      type: Number,
      default: 0,
      min: [0, 'Comments count cannot be negative'],
    },
    location: {
      latitude: {
        type: Number,
        required: true,
        min: [-90, 'Latitude must be between -90 and 90'],
        max: [90, 'Latitude must be between -90 and 90'],
      },
      longitude: {
        type: Number,
        required: true,
        min: [-180, 'Longitude must be between -180 and 180'],
        max: [180, 'Longitude must be between -180 and 180'],
      },
    },
  },
  {
    timestamps: true,
    collection: 'offers',
  }
);

export const OfferModel = model<OfferDocument>('Offer', offerSchema);
