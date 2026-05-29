import { ConfigService } from "@nestjs/config";

/**
 * Supports both MONGODB_URI (canonical for deployment) and legacy MONGO_URI.
 */
export function getMongoUri(
  configService: ConfigService
): string {
  const uri =
    configService.get<string>("MONGODB_URI") ||
    configService.get<string>("MONGO_URI");

  if (!uri) {
    throw new Error(
      "Missing MongoDB connection string. Set MONGODB_URI (or legacy MONGO_URI) in environment variables."
    );
  }

  return uri;
}
