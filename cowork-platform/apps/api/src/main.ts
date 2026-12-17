import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';
import cookieParser from 'cookie-parser';
import type { Env } from './config/env.js';
import { SocketIoAdapter } from './modules/realtime/socket-io.adapter.js';


async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser())
  app.enableShutdownHooks()
  
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  app.useWebSocketAdapter(new SocketIoAdapter(app, config.get('CORS_ORIGIN')))

  app.setGlobalPrefix('api');
  app.enableCors({ origin: config.get('CORS_ORIGIN'), credentials: true });

  await app.listen(config.get('PORT'), '0.0.0.0');
}
void bootstrap();