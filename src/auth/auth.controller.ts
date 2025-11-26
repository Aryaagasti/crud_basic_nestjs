import {
  Controller,
  Post,
  Body,
  Res,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import type { Response, Request } from 'express';
import { JwtPayload } from './interfaces/jwt-payload.type';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ message: string }> {
    const user = await this.authService.validateUser(dto.email, dto.password);

    const { accessToken, refreshToken } =
      await this.authService.generateTokens(user);

    res.cookie('access_token', accessToken, { httpOnly: true });
    res.cookie('refresh_token', refreshToken, { httpOnly: true });

    return { message: 'Login successful' };
  }

  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ message: string }> {
    const token = req.cookies?.['refresh_token'] as string | undefined;
    if (!token) throw new UnauthorizedException();

    const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
      secret: 'REFRESH_SECRET',
    });

    const newAccessToken = await this.jwtService.signAsync(
      { sub: payload.sub, email: payload.email },
      { secret: 'ACCESS_SECRET', expiresIn: '15m' },
    );

    res.cookie('access_token', newAccessToken, { httpOnly: true });

    return { message: 'Token refreshed' };
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response): { message: string } {
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return { message: 'Logged out' };
  }
}
