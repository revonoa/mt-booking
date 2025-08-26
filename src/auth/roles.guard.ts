import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../prisma/prisma.service';
import { ROLES_KEY, Role } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector, private prisma: PrismaService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const user = req.user as { id: number } | undefined;
    const tenantId = req.tenantId as number | undefined;
    if (!user) throw new ForbiddenException('Login required');
    if (!tenantId) throw new ForbiddenException('X-Tenant-ID required');

    const membership = await this.prisma.membership.findUnique({
      where: { userId_tenantId: { userId: user.id, tenantId } },
      select: { role: true },
    });
    if (!membership) throw new ForbiddenException('No membership');

    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!required || required.length === 0) return true; // 멤버만이면 통과
    if (required.includes(membership.role as Role)) return true;

    throw new ForbiddenException('Insufficient role');
  }
}