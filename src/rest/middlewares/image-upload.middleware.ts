import multer from 'multer';
import { join } from 'node:path';
import { Request, Response, NextFunction } from 'express';
import { buildFileName } from '../../shared/uploads/index.js';
import { BadRequestError } from '../../shared/errors/index.js';
import { ALLOWED_IMAGE_MIME, IMAGE_MAX_SIZE_5MB } from '../../constants/index.js';
import { IMiddleware } from './middleware.interface.js';
import { isOneOf } from '../../shared/utils/index.js';

export interface IImageUploadOptions {
  uploadDir: string;
  folder: 'avatars' | 'photos';
  fieldName: string;
}

export function imageUploadMiddleware(options: IImageUploadOptions): IMiddleware {
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, join(options.uploadDir, options.folder)),
    filename: (_req, file, cb) => cb(null, buildFileName(file.mimetype, file.originalname)),
  });

  const upload = multer({
    storage,
    limits: { fileSize: IMAGE_MAX_SIZE_5MB, files: 1 },
    fileFilter: (_req, file, cb) => {
      if (!isOneOf(ALLOWED_IMAGE_MIME, file.mimetype)) {
        cb(new BadRequestError(`Unsupported file type: ${file.mimetype}`));
        return;
      }
      cb(null, true);
    },
  });

  const multerHandler = upload.single(options.fieldName);

  return {
    execute(req: Request, res: Response, next: NextFunction): void {
      multerHandler(req, res, (err) => {
        if (err) {
          return next(err);
        }
        return next();
      });
    }
  };
}
