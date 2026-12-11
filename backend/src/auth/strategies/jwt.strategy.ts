import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";
import { UsersService } from "../../users/users.service.js";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {

    constructor (
        private configService: ConfigService,
        private usersService: UsersService
    ) { 
        super({
                jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
                ignoreExpiration: false,
                secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
            });

    }

    async validate(payload: {sub: string; username: string}) {

        const user = await this.usersService.findUserById(payload.sub)

        if(!user) {
            throw new UnauthorizedException('User not found')
        }

        return user.userResponseSafety()
    }
}