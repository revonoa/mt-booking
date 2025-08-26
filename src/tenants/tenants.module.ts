import { Module } from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { TenantsController } from './tenants.controller';
import { RolesGuard } from '../auth/roles.guard';

@Module({ controllers: [TenantsController], providers: [TenantsService, RolesGuard] })
export class TenantsModule {}