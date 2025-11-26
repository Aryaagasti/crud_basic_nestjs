import { HttpException, HttpStatus } from '@nestjs/common';

export class UserBlockedExpetion extends HttpException {
  constructor() {
    super('User is blocked', HttpStatus.FORBIDDEN);
  }
}
