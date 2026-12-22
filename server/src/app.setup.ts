import {
  ClassSerializerInterceptor,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';

/** Réglages HTTP communs au serveur et aux tests de bout en bout. */
export function configureApp(app: INestApplication): INestApplication {
  // Un import de plusieurs milliers de publications dépasse les 100 ko par défaut
  (app as NestExpressApplication).useBodyParser('json', { limit: '10mb' });
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  // Applique les @Exclude() des entités : empreinte et secret 2FA restent ici
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  return app;
}
