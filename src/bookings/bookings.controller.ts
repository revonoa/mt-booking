import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles, Role } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BookingsService } from './bookings.service';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private svc: BookingsService) {}

  // 월/주/일 뷰 공통: from~to 범위에 겹치는 모든 예약
  @Get()
  list(
    @Req() req: any,
    @Query('resourceId') resourceId?: string,
    @Query('from') fromStr?: string,
    @Query('to') toStr?: string,
  ) {
    const from = fromStr ? new Date(fromStr) : undefined;
    const to   = toStr   ? new Date(toStr)   : undefined;
    return this.svc.list(req.tenantId, resourceId ? Number(resourceId) : undefined, from, to);
  }

  // 스태프 이상이 생성 가능
  @Post()
  @Roles('STAFF' as Role, 'ADMIN' as Role, 'OWNER' as Role)
  create(@Req() req: any, @Body() b: any) {
    if (!b?.resourceId || !b?.startsAt || !b?.endsAt) {
      return { ok:false, message:'resourceId/startsAt/endsAt required' };
    }
    // req.user.id는 JwtStrategy에서 넣어줌
    const userId = req.user?.id ?? null;
    return this.svc.create(req.tenantId, userId, {
      resourceId: Number(b.resourceId),
      title: b?.title,
      startsAt: String(b.startsAt),
      endsAt: String(b.endsAt),
    });
  }

  // 취소
  @Post(':id/cancel')
  @Roles('STAFF' as Role, 'ADMIN' as Role, 'OWNER' as Role)
  cancel(@Req() req: any, @Param('id') id: string) {
    return this.svc.cancel(req.tenantId, Number(id));
  }

  @Get('calendar')
listForCalendar(
  @Req() req: any,
  @Query('resourceId') resourceId?: string,
  @Query('from') fromStr?: string,
  @Query('to') toStr?: string,
) {
  const from = fromStr ? new Date(fromStr) : undefined;
  const to   = toStr   ? new Date(toStr)   : undefined;
  return this.svc
    .list(req.tenantId, resourceId ? Number(resourceId) : undefined, from, to)
    .then(rows => rows.map(r => ({
      id: r.id,
      title: r.title,
      start: r.startsAt.toISOString(),
      end:   r.endsAt.toISOString(),
      resourceId: r.resourceId
    })));
}
}
