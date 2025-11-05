import { Request, Response, NextFunction } from 'express';
import morgan from 'morgan';
import logger from '../utils/logger';
import config from '../config/env';
import { AuthRequest } from './auth.middleware';

morgan.token('ip', (req: Request) => req.ip || req.socket.remoteAddress);
morgan.token('user', (req: Request) => {
  const authReq = req as AuthRequest;
  return authReq.user?.id || 'anonymous';
});

const logFormat = ':method :url :status :response-time ms - :ip - :user';

const morganStream = {
  write: (message: string) => {
    logger.info(message.trim());
  },
};

const devFormat = morgan(logFormat, {
  stream: morganStream,
  skip: (req: Request, res: Response) => {
    return res.statusCode >= 400;
  },
});

const prodFormat = morgan(logFormat, {
  stream: morganStream,
  skip: (req: Request, res: Response) => {
    return res.statusCode >= 400;
  },
});

export const loggingMiddleware =
  config.nodeEnv === 'production' ? prodFormat : devFormat;

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logData = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip || req.socket.remoteAddress,
      userAgent: req.get('user-agent'),
    };

    if (res.statusCode >= 400) {
      logger.warn('HTTP 요청 실패', logData);
    } else {
      logger.info('HTTP 요청 성공', logData);
    }
  });

  next();
};

