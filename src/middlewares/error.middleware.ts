import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import logger from '../utils/logger';
import config from '../config/env';

export const notFoundHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const error = new AppError(
    `경로를 찾을 수 없습니다: ${req.originalUrl}`,
    404
  );
  next(error);
};

export const globalErrorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    logger.error('애플리케이션 에러:', {
      message: err.message,
      statusCode: err.statusCode,
      stack: err.stack,
      path: req.originalUrl,
      method: req.method,
    });

    return res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
        ...(err.details && { details: err.details }),
        ...(config.nodeEnv === 'development' && { stack: err.stack }),
      },
    });
  }

  logger.error('예상치 못한 에러:', {
    message: err.message,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method,
  });

  res.status(500).json({
    success: false,
    error: {
      message: '서버 내부 오류가 발생했습니다.',
      ...(config.nodeEnv === 'development' && {
        message: err.message,
        stack: err.stack,
      }),
    },
  });
};

export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

