import type { CommentDocument } from './comment.entity.js';

declare module 'express-serve-static-core' {
  interface Request {
    comment?: CommentDocument;
  }
}
