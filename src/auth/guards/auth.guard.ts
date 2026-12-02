import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'

// Guard der kører før en route: lukker kun igennem hvis requesten har en gyldig JWT.
@Injectable()
export class AuthGuard implements CanActivate {
    constructor(private JwtService: JwtService) {}

    async canActivate(context: ExecutionContext) {
        const request = context.switchToHttp().getRequest()
        // Headeren ser sådan ud: "Authorization: Bearer <token>"
        const authorization = request.headers.authorization
        // Tag delen efter "Bearer "
        const token = authorization?.split(' ')[1]

        if (!token) {
            throw new UnauthorizedException()
        }

        try {
            // Tjekker signatur og udløbstid, og giver payloaden tilbage
            const tokenPayload = await this.JwtService.verifyAsync(token)
            // Gemmer brugeren på requesten, så controllere kan bruge request.user
            request.user = {
                id: tokenPayload.sub,
                name: tokenPayload.name,
                email: tokenPayload.email,
                role: tokenPayload.role
            }
            return true
        } catch (error) {
            // Ugyldigt eller udløbet token
            throw new UnauthorizedException()
        }
    }
}