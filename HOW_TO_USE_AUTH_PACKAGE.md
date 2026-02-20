# How to Use Auth Shield

The `auth-shield` package is now configured to be used as an npm package.

## 1. Installation

You can install it directly from the file system (for local development) or publish it.

**Local Installation:**
In your target project (e.g., `apex-backend`), run:

```bash
npm install ../auth-service
```
> This will install the package as `auth-shield`.

## 2. Importing Modules

You can now import `AuthModule`, `UsersModule`, `AuthService`, etc., directly from `auth-shield`.

```typescript
import { Module } from '@nestjs/common';
import { AuthModule, UsersModule } from 'auth-shield';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    // ...
  ],
})
export class AppModule {}
```

## 3. Important Considerations

### Dependencies
The `AuthModule` relies on `MongooseModule` and `ConfigModule`. Your application **must** initialize these modules globally or ensure they are available in the context where `AuthModule` is imported.

- **Storage**: Ensure `MongooseModule.forRoot(...)` is called in your `AppModule`.
- **Config**: Ensure environment variables (like `JWT_ACCESS_SECRET`, `MONGO_URI`) are set.

### Guards and Decorators
You can reuse guards and decorators:

```typescript
import { JwtAuthGuard, RolesGuard, Roles } from 'auth-shield';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {}
```
