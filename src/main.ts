import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

// Startpunktet for appen: bygger Nest-appen ud fra AppModule og starter HTTP-serveren.
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Lytter på PORT fra miljøvariablerne, ellers på 3000
  await app.listen(process.env.PORT ?? 3000);
}
// Top-level await virker fordi projektet er ESM
await bootstrap();
