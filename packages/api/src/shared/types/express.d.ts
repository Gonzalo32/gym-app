// packages/api/src/shared/types/express.d.ts
import { IUser } from '@antigravity/shared';

declare global {
  namespace Express {
    interface Request {
      user?: string | jwt.JwtPayload; // We can type it strictly later
    }
  }
}
