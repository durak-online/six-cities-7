import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { inject, injectable } from 'inversify';
import { Component } from '../../types/index.js';
import { IConfig, RestSchema } from '../../config/index.js';

export interface ITokenPayload extends JWTPayload {
  sub: string; // id пользователя
}

@injectable()
export class JwtService {
  private readonly secret: Uint8Array;

  constructor(@inject(Component.IConfig) config: IConfig<RestSchema>) {
    this.secret = new TextEncoder().encode(config.get('JWT_SECRET'));
  }

  public async sign(userId: string): Promise<string> {
    return new SignJWT({})
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(userId)
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(this.secret);
  }

  public async verify(token: string): Promise<ITokenPayload> {
    const { payload } = await jwtVerify<ITokenPayload>(token, this.secret, {
      algorithms: ['HS256'],
      requiredClaims: ['sub'],
    });
    return payload;
  }
}
