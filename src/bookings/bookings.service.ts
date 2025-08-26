import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async list(tenantId: number, resourceId: number | undefined, from?: Date, to?: Date) {
    const where: any = { tenantId };
    if (resourceId) where.resourceId = resourceId;
    if (from && to) {
      where.startsAt = { lt: to };
      where.endsAt = { gt: from };
    }
    return this.prisma.booking.findMany({
      where,
      orderBy: { startsAt: 'asc' },
      include: { resource: true, user: true },
    });
  }

  /**
   * 겹침방지: 트랜잭션 안에서 잠금 검사를 먼저 수행
   */
  async create(tenantId: number, userId: number | null, dto: { resourceId: number; title: string; startsAt: string; endsAt: string }) {
    const starts = new Date(dto.startsAt);
    const ends = new Date(dto.endsAt);
    if (!isFinite(starts.getTime()) || !isFinite(ends.getTime()) || starts >= ends)
      throw new BadRequestException('invalid time range');

    // 해당 리소스가 내 테넌트 것인지 확인
    const res = await this.prisma.resource.findUnique({ where: { id: dto.resourceId } });
    if (!res || res.tenantId !== tenantId) throw new NotFoundException('resource not found');

    console.log('[BOOKING CREATE] tenant', tenantId, 'user', userId, dto);
    return this.prisma.$transaction(async (tx) => {
      // 1) 충돌 후보를 잠금 조회 (FOR UPDATE: 문장 끝)
      //   - MySQL에서는 모델명이 테이블명 (기본: Booking) 으로 생성됨
      const conflict = await tx.$queryRaw<
        Array<{ id: number }>
      >`SELECT id FROM Booking
         WHERE tenantId = ${tenantId}
           AND resourceId = ${dto.resourceId}
           AND status <> 'CANCELLED'
           AND startsAt < ${ends}
           AND endsAt   > ${starts}
         LIMIT 1
         FOR UPDATE`;

      if (conflict.length) throw new BadRequestException('time slot conflict');

      
      // 2) 이상 없으면 생성
      return tx.booking.create({
        data: {
          tenantId,
          resourceId: dto.resourceId,
          userId: userId ?? null,
          title: dto.title || 'Booking',
          startsAt: starts,
          endsAt: ends,
          status: 'CONFIRMED',
        },
      });
    });
  }

  async cancel(tenantId: number, id: number) {
    const cur = await this.prisma.booking.findUnique({ where: { id } });
    if (!cur || cur.tenantId !== tenantId) throw new NotFoundException('booking not found');
    return this.prisma.booking.update({ where: { id }, data: { status: 'CANCELLED' } });
  }
}
