import createApp from './app';
import config from './config/env';
import DatabaseConnection from './config/database';
import logger from './utils/logger';

const startServer = async (): Promise<void> => {
  try {
    await DatabaseConnection.initializePostgreSQL();
    await DatabaseConnection.initializeRedis();

    const app = createApp();

    const server = app.listen(config.port, () => {
      logger.info(`서버가 포트 ${config.port}에서 실행 중입니다.`);
      logger.info(`환경: ${config.nodeEnv}`);
      logger.info(`서버 URL: ${config.serverUrl}`);
    });

    const shutdown = async (signal: string) => {
      logger.info(`${signal} 신호를 받았습니다. 서버를 종료합니다...`);

      server.close(async () => {
        logger.info('HTTP 서버가 종료되었습니다.');

        try {
          await DatabaseConnection.closeAllConnections();
          logger.info('데이터베이스 연결이 종료되었습니다.');
          process.exit(0);
        } catch (error: unknown) {
          logger.error('종료 중 오류 발생:', error);
          process.exit(1);
        }
      });

      setTimeout(() => {
        logger.error('강제 종료: 모든 연결이 10초 내에 종료되지 않았습니다.');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    process.on('unhandledRejection', (reason: unknown) => {
      logger.error('처리되지 않은 Promise 거부:', reason);
      shutdown('unhandledRejection');
    });

    process.on('uncaughtException', (error: Error) => {
      logger.error('처리되지 않은 예외:', error);
      shutdown('uncaughtException');
    });
  } catch (error: unknown) {
    logger.error('서버 시작 실패:', error);
    process.exit(1);
  }
};

startServer();

