import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { LoginDto, JwtPayload, AuthResponse } from "./dto/auth.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const { username, password } = loginDto;

    const validUsername = this.configService.get<string>("AUTH_USERNAME");
    const validPassword = this.configService.get<string>("AUTH_PASSWORD");

    if (username !== validUsername || password !== validPassword) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const payload: JwtPayload = {
      username,
      sub: "1",
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        username,
      },
    };
  }

  async validateUser(payload: JwtPayload): Promise<any> {
    const validUsername = this.configService.get<string>("AUTH_USERNAME");

    if (payload.username === validUsername) {
      return { userId: payload.sub, username: payload.username };
    }

    return null;
  }
}
