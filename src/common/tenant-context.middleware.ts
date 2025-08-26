import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

declare module 'express-serve-static-core' {
  interface Request { tenantId?: number }
}

@Injectable()
export class TenantContextMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction) {
    const hdr = req.header('x-tenant-id');
    if (hdr && /^\d+$/.test(hdr)) req.tenantId = Number(hdr);
    next();
  }
}