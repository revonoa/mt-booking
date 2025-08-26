import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class TenantsService {
constructor(private prisma: PrismaService) {}
list() { return this.prisma.tenant.findMany(); }
create(name: string) { return this.prisma.tenant.create({ data: { name } }); }
}