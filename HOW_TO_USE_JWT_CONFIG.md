# How to Use JWT Configuration in Another Project

This guide explains how to reuse the `jwt.config.ts` pattern in another NestJS project.

## 1. Prerequisites

Ensure the target project has `@nestjs/config` installed.

```bash
npm install @nestjs/config
```

## 2. Copy the Configuration File

Copy `src/config/jwt.config.ts` to your new project's config directory (e.g., `src/config/jwt.config.ts`).

**File Content:**
```typescript
import { registerAs } from '@nestjs/config';

export default registerAs('jwt', () => ({
  accessSecret: process.env.JWT_ACCESS_SECRET || 'access-secret',
  accessExpiration: process.env.JWT_ACCESS_EXPIRATION || '15m',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'refresh-secret',
  refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '7d',
}));
```

## 3. Register in AppModule

Import the config file and add it to the `load` array in `ConfigModule.forRoot` within `src/app.module.ts`.

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import jwtConfig from './config/jwt.config'; // Import the file

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [jwtConfig], // Add to load array
    }),
    // ... other modules
  ],
})
export class AppModule {}
```

## 4. Use in a Module (e.g., AuthModule)

Inject `ConfigService` or use `ConfigType` to access the values. Since we used `registerAs('jwt', ...)`, properties are available under the `jwt` namespace.

**Example using `ConfigService`:**

```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('jwt.accessSecret'),
        signOptions: {
          expiresIn: configService.get('jwt.accessExpiration'),
        },
      }),
      inject: [ConfigService],
    }),
  ],
})
export class AuthModule {}
```

## 5. Environment Variables

Make sure to add the corresponding variables to your `.env` file in the new project:

```env
JWT_ACCESS_SECRET=your_secret_key
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_REFRESH_EXPIRATION=7d
```
