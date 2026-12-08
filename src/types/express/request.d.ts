import type { UserDocument } from '../../modules/user/index.js';

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
    }
  }
}
export {};
