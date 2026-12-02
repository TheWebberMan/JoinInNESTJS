import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

// Standard-controller fra Nest-skabelonen: svarer på GET /
@Controller()
export class AppController {
  // Nest injicerer AppService automatisk (dependency injection)
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
