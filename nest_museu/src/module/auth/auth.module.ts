import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { EmailModule } from '../email/email.module';
import { EventBooking } from '../event/entities/eventbooking.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { UsuarioModule } from '../usuario/usuario.module';
import { LocalAuthenticationGuard } from './config/guards/localAuthentication.guard';
import { LocalStrategy } from './config/strategy/local/local.strategy';
import { FacebookOAuthStrategy } from './config/strategy/providers/facebook-oauth.strategy';
import { GitHubOAuthStrategy } from './config/strategy/providers/github-oauth.strategy';
import { GoogleOAuthStrategy } from './config/strategy/providers/google-oauth.strategy';
import { AccountController } from './controllers/account.controller';
import { AccountProfileController } from './controllers/account-profile.controller';
import { AuthenticationController } from './controllers/authentication.controller';
import { OAuthController } from './controllers/oauth.controller';
import { ProfileAvatarController } from './controllers/profile-avatar.controller';
import { TwoFactorAuthenticationController } from './controllers/twoFactorAuthentication.controller';
import { Account } from './entities/account.entity';
import { Credentials } from './entities/credentials.entity';
import { Session } from './entities/session.entity';
import { AccountService } from './service/account.service';
import { AuthenticationService } from './service/authentication.service';
import { OAuthService } from './service/oauth.service';
import { ProfileAvatarService } from './service/profile-avatar.service';
import { SessionService } from './service/session.service';
import { TwoFactorAuthenticationService } from './service/twoFactorAuthentication.service';
import { JwtStrategy } from './config/strategy/jwt/jwt.strategy';
import { JwtRefreshTokenStrategy } from './config/strategy/jwt/jwt-refresh-token.strategy';

const moduleController = [
  AccountController,
  AccountProfileController,
  AuthenticationController,
  TwoFactorAuthenticationController,
  OAuthController,
  ProfileAvatarController,
];

const moduleProviders = [
  AuthenticationService,
  LocalStrategy,
  LocalAuthenticationGuard,
  AccountService,
  TwoFactorAuthenticationService,
  SessionService,
  OAuthService,
  ProfileAvatarService,
  GoogleOAuthStrategy,
  FacebookOAuthStrategy,
  GitHubOAuthStrategy,
  JwtStrategy,
  JwtRefreshTokenStrategy,
];

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario, Session, Account, Credentials, EventBooking]),
    forwardRef(() => EmailModule),
    forwardRef(() => UsuarioModule),
    ConfigModule,
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_ACCESS_TOKEN_SECRET'), // Use a sua variável de ambiente
        signOptions: {
          expiresIn: configService.get('JWT_ACCESS_TOKEN_EXPIRATION_TIME'),
        },
      }),
    }),
  ],
  providers: [...moduleProviders],
  controllers: [...moduleController],
  exports: [AccountService, AuthenticationService],
})
export class AuthModule {}
