export interface JwtPayload {
  sub: string; // id do usuário
  jti?: string; // id da sessão
  iat?: number;
  exp?: number;
}