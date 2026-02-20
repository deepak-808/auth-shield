# How to Deploy Auth Service

You can deploy the `auth-service` as a standalone microservice using Docker.

## Prerequisites

- Docker installed on your machine or server.

## Deployment Steps

1. **Build the Docker Image**
   ```bash
   docker build -t auth-service .
   ```

2. **Run the Container**
   Ensure you provide the necessary environment variables. You can pass them using a `.env` file or command flags.

   ```bash
   docker run -d \
     -p 3000:3000 \
     --env-file .env \
     --name auth-service-container \
     auth-service
   ```

   > **Note**: If running locally with MongoDB in another container, ensure they are on the same Docker network.

3. **Verify**
   Check logs to ensure it started correctly:
   ```bash
   docker logs -f auth-service-container
   ```

## Cloud Deployment (Example: Render/Heroku)

1. Connect your repository to the cloud provider.
2. Set the Environment Variables (`MONGO_URI`, `JWT_ACCESS_SECRET`, etc.) in the dashboard.
3. The provider will automatically detect the `Dockerfile` and build/deploy the service.
