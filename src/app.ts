import express, { Application } from 'express';
import cookieParser from 'cookie-parser';
import routes from './routes';
import {
  securityMiddleware,
  rateLimiter,
} from './middlewares/security.middleware';
import { loggingMiddleware, requestLogger } from './middlewares/logging.middleware';
import {
  globalErrorHandler,
  notFoundHandler,
} from './middlewares/error.middleware';
import config from './config/env';

const createApp = (): Application => {
  const app = express();

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  app.use(...securityMiddleware);

  app.use('/api/', rateLimiter);

  app.use(loggingMiddleware);
  app.use(requestLogger);

  app.use('/', routes);

  app.use(notFoundHandler);

  app.use(globalErrorHandler);

  return app;
};

export default createApp;

