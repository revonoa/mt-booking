import { Body, Controller, Get, Post } from '@nestjs/common';
import { TenantsService } from './tenants.service';
@Controller('tenants')
export class TenantsController {
constructor(private svc: TenantsService) {}
@Get()
list() { return this.svc.list(); }
@Post()
create(@Body('name') name: string) {
if (!name?.trim()) return { ok:false, message:'name required' };
return this.svc.create(name.trim());
}
}