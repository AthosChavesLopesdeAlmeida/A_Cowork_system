// modules/realtime/socket-io.adapter.ts
import type { INestApplicationContext } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';

// O mesmo tipo que o IoAdapter usa por baixo, qualquer que seja a versão do socket.io
type IoServerOptions = Parameters<IoAdapter['createIOServer']>[1];

// O Socket.IO não usa o enableCors do Express, então o CORS entra aqui
export class SocketIoAdapter extends IoAdapter {
  constructor(
    app: INestApplicationContext,
    private readonly corsOrigin: string,
  ) {
    super(app);
  }

  override createIOServer(port: number, options?: IoServerOptions) {
    return super.createIOServer(port, {
      ...options,
      cors: { origin: this.corsOrigin, credentials: true },
    } as IoServerOptions);
  }
}