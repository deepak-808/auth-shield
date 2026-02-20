# How to Publish Auth Service to NPM

You can publish the `auth-service` as an NPM package to share the `AuthModule`, `AuthService`, and other utilities.

## Prerequisites

1. Create an account on [npmjs.com](https://www.npmjs.com/).
2. Login to npm in your terminal:
   ```bash
   npm login
   ```

## Publishing Steps

1. **Update Version**: Bump the version in `package.json` before each release.
   ```bash
   npm version patch  # or minor/major
   ```

2. **Publish**: Run the publish command. This will automatically run `npm run build` first.
   ```bash
   npm publish --access public
   ```

   > Note: `--access public` is required for scoped packages unless you have a paid plan. Since `auth-shield` is unscoped, you can just run `npm publish`.

## Usage in Other Projects

After publishing, you can install it in other projects:

```bash
npm install auth-shield
```
