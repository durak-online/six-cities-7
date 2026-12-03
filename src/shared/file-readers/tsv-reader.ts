import { IFileReader } from './file-reader.interface.js';
import {
  TOffer,
  TConvenience,
  TLocation,
  asCity,
  asConvenience,
  asHousingType, TUser,
} from '../../types/index.js';
import {
  asBoolean,
  asDate,
  asFloatInRange,
  asIntInRange,
  asStringInLenRange, readLines,
} from '../utils/index.js';
import {
  TITLE_LENGTH,
  DESCRIPTION_LENGTH,
  PHOTOS_COUNT,
  RATING_RANGE,
  ROOMS_COUNT_RANGE,
  GUESTS_COUNT_RANGE,
  PRICE_RANGE,
  TSV_COLUMNS_COUNT,
  TSV_LIST_SEPARATOR,
} from '../../constants/index.js';
import { injectable } from 'inversify';

@injectable()
export class TSVReader implements IFileReader<TOffer> {
  public async *read(path: string): AsyncGenerator<TOffer> {
    for await (const rawLine of readLines(path)) {
      const line = rawLine.trim();

      if (line.length === 0) {
        continue;
      }

      const offer = this.parseLine(line);

      if (offer !== null) {
        yield offer;
      }
    }
  }

  private parseLine(line: string): TOffer | null {
    const parts = line.split('\t');

    if (parts.length !== TSV_COLUMNS_COUNT) {
      throw new Error(`Expected ${TSV_COLUMNS_COUNT} columns, got ${parts.length}"`);
    }

    const [
      titleRaw, descriptionRaw, publishDateRaw, cityRaw, previewUrl, photoUrlsRaw,
      isPremiumRaw, ratingRaw, housingTypeRaw, roomsCountRaw,
      guestsCountRaw, priceRaw, conveniencesRaw, authorRaw,
      commentsCountRaw, locationRaw,
    ] = parts;

    return {
      title: asStringInLenRange(titleRaw, TITLE_LENGTH.min, TITLE_LENGTH.max),
      description: asStringInLenRange(descriptionRaw, DESCRIPTION_LENGTH.min, DESCRIPTION_LENGTH.max),
      publishDate: asDate(publishDateRaw),
      city: asCity(cityRaw),
      previewUrl,
      photoUrls: this.parsePhotos(photoUrlsRaw),
      isPremium: asBoolean(isPremiumRaw),
      rating: asFloatInRange(ratingRaw, RATING_RANGE.min, RATING_RANGE.max),
      housingType: asHousingType(housingTypeRaw),
      roomsCount: asIntInRange(roomsCountRaw, ROOMS_COUNT_RANGE.min, ROOMS_COUNT_RANGE.max),
      guestsCount: asIntInRange(guestsCountRaw, GUESTS_COUNT_RANGE.min, GUESTS_COUNT_RANGE.max),
      price: asIntInRange(priceRaw, PRICE_RANGE.min, PRICE_RANGE.max),
      conveniences: this.parseConveniences(conveniencesRaw),
      author: this.parseAuthor(authorRaw),
      commentsCount: asIntInRange(commentsCountRaw, 0, Number.MAX_SAFE_INTEGER),
      location: this.parseLocation(locationRaw),
    };
  }

  private parsePhotos(raw: string): string[] {
    const photos = raw.split(TSV_LIST_SEPARATOR).map((photo) => photo.trim());

    if (photos.length !== PHOTOS_COUNT) {
      throw new Error(`Expected ${PHOTOS_COUNT} photos, got ${photos.length}`);
    }

    return photos;
  }

  private parseConveniences(raw: string): TConvenience[] {
    return raw
      .split(TSV_LIST_SEPARATOR)
      .map((item) => asConvenience(item.trim()));
  }

  private parseLocation(raw: string): TLocation {
    const [latitudeRaw, longitudeRaw] = raw.split(TSV_LIST_SEPARATOR);

    if (!latitudeRaw || !longitudeRaw) {
      throw new Error(`Invalid location format: "${raw}"`);
    }

    const latitude = Number.parseFloat(latitudeRaw);
    const longitude = Number.parseFloat(longitudeRaw);

    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      throw new Error(`Invalid coordinates: "${raw}"`);
    }

    return { latitude, longitude };
  }

  private parseAuthor(raw: string): TUser {
    try {
      return JSON.parse(raw) as TUser;
    } catch {
      throw new Error(`Invalid author JSON: "${raw}"`);
    }
  }
}
