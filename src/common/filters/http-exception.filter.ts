import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';

type ValidationErrorResponse = {
  statusCode: number;
  message: string[];
  error: string;
};

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status = exception.getStatus();

    // 👇 THIS returns string | object
    const exceptionRes = exception.getResponse();

    let validationMessages: string | string[];

    // TYPE GUARD — check if this is a validation error (message: string[])
    if (
      typeof exceptionRes === 'object' &&
      exceptionRes !== null &&
      'message' in exceptionRes &&
      Array.isArray((exceptionRes as ValidationErrorResponse).message)
    ) {
      // safe cast here
      validationMessages = (exceptionRes as ValidationErrorResponse).message;
    } else {
      // fallback: normal error message
      validationMessages = exception.message;
    }

    response.status(status).json({
      success: false,
      message: validationMessages,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
