import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private svc: AuthService) {}

  @Post('signup')
  signup(@Body() b: any) {
    if (!b?.email || !b?.password || !b?.displayName) return { ok:false, message:'email/password/displayName required' };
    return this.svc.signup(b.email, b.password, b.displayName);
  }

  @Post('login')
  login(@Body() b: any) {
    if (!b?.email || !b?.password) return { ok:false, message:'email/password required' };
    return this.svc.login(b.email, b.password);
  }
}