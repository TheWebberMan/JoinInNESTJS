import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

// Startpunktet for appen: bygger Nest-appen ud fra AppModule og starter HTTP-serveren.
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Tillader kald fra andre origins, fx Expo-appen i browseren (localhost:8081).
  // Sikkert nok her, fordi login sendes som Bearer-token i en header, ikke som cookie.
  app.enableCors();
  // Lytter på PORT fra miljøvariablerne, ellers på 3000
  await app.listen(process.env.PORT ?? 3000);
}
// Top-level await virker fordi projektet er ESM
await bootstrap();
