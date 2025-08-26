import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles, Role } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { ResourcesService } from './resources.service';

@Controller('resources')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ResourcesController {
  constructor(private svc: ResourcesService) {}

  @Get() // 멤버면 조회 가능
  list(@Req() req: any) {
    return this.svc.list(req.tenantId);
  }

  @Post() // 관리자 이상만 생성
  @Roles('ADMIN' as Role, 'OWNER' as Role)
  create(@Req() req: any, @Body() b: any) {
    if (!b?.name?.trim()) return { ok: false, message: 'name required' };
    return this.svc.create(req.tenantId, b.name.trim(), b.timezone || 'UTC');
  }

  @Patch(':id') // 관리자 이상
  @Roles('ADMIN' as Role, 'OWNER' as Role)
  update(@Req() req: any, @Param('id') id: string, @Body() b: any) {
    return this.svc.update(req.tenantId, Number(id), { name: b?.name, timezone: b?.timezone });
  }

  @Delete(':id') // 관리자 이상
  @Roles('ADMIN' as Role, 'OWNER' as Role)
  remove(@Req() req: any, @Param('id') id: string) {
    return this.svc.remove(req.tenantId, Number(id));
  }
}
