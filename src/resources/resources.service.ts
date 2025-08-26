import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ResourcesService {
  constructor(private prisma: PrismaService) {}

  list(tenantId: number) {
    return this.prisma.resource.findMany({ where: { tenantId }, orderBy: { id: 'asc' } });
  }

  async create(tenantId: number, name: string, timezone = 'UTC') {
    return this.prisma.resource.create({ data: { tenantId, name, timezone } });
  }

  async update(tenantId: number, id: number, patch: { name?: string; timezone?: string }) {
    const res = await this.prisma.resource.findUnique({ where: { id } });
    if (!res || res.tenantId !== tenantId) throw new NotFoundException('resource not found');
    return this.prisma.resource.update({ where: { id }, data: patch });
  }

  async remove(tenantId: number, id: number) {
    const res = await this.prisma.resource.findUnique({ where: { id } });
    if (!res || res.tenantId !== tenantId) throw new NotFoundException('resource not found');
    // 예약이 있으면 지우지 못하게 하려면 여기서 가드
    await this.prisma.resource.delete({ where: { id } });
    return { ok: true };
  }
}
