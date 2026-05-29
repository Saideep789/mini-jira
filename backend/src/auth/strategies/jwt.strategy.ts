import { Injectable } from "@nestjs/common";

import { ConfigService } from "@nestjs/config";

import { PassportStrategy } from "@nestjs/passport";

import {
  ExtractJwt,
  Strategy,
} from "passport-jwt";

@Injectable()
export class JwtStrategy extends PassportStrategy(
  Strategy
) {
  constructor(
    configService: ConfigService
  ) {
    super({
      jwtFromRequest:
        ExtractJwt.fromAuthHeaderAsBearerToken(),

      ignoreExpiration: false,

      secretOrKey:
        configService.get<string>(
          "JWT_SECRET"
        ) || "MY_SECRET_KEY",
    });
  }

  async validate(payload: {
    id: string;
    email: string;
  }) {
    return {
      userId: payload.id,
      email: payload.email,
    };
  }
}
