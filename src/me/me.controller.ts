import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

@Controller('me')
@UseGuards(JwtAuthGuard)
export class MeController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async me(@Req() req: any) {
    const u = await this.prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, displayName: true }
    });
    return u;
  }

  @Get('memberships')
  async memberships(@Req() req: any) {
    return this.prisma.membership.findMany({
      where: { userId: req.user.id },
      select: { tenantId: true, role: true, tenant: { select: { name: true } } },
      orderBy: { tenantId: 'asc' },
    });
  }
}
