import { Module,MiddlewareConsumer  } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { TenantsModule } from './tenants/tenants.module';
import { TenantContextMiddleware } from './common/tenant-context.middleware';
import { AuthModule } from './auth/auth.module';
import { ResourcesModule } from './resources/resources.module';
import { BookingsModule } from './bookings/bookings.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { MeModule } from './me/me.module';

@Module({
  imports: [ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'public'),
      serveRoot: '/ui',
    }),PrismaModule, TenantsModule,AuthModule,
    ResourcesModule, BookingsModule,MeModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {configure(c: MiddlewareConsumer){
  c.apply(TenantContextMiddleware).forRoutes('*');
}}
