import { Injectable } from '@nestjs/common';

// @Injectable gør at klassen kan injiceres i andre klasser (fx AppController)
@Injectable()
export class AppService {
  getHello(): string {
    return 'NESTJS is running';
  }
}
