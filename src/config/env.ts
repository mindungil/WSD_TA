import dotenv from 'dotenv';
import path from 'path';

const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env';
dotenv.config({ path: path.resolve(process.cwd(), envFile) });

interface EnvConfig {
  nodeEnv: string;
  port: number;
  serverUrl: string;
  
  // PostgreSQL
  db: {
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
  };
  
  // Redis
  redis: {
    host: string;
    port: number;
    password?: string;
  };
  
  // JWT
  jwt: {
    secret: string;
    expire: string;
    cookieExpire: number;
  };
  
  // Security
  security: {
    bcryptRounds: number;
    rateLimitWindowMs: number;
    rateLimitMaxRequests: number;
  };
  
  // CORS
  corsOrigin: string;
  
  // Logging
  logLevel: string;
  logDir: string;
}

const getEnvConfig = (): EnvConfig => {
  const requiredEnvVars = [
    'NODE_ENV',
    'PORT',
    'DB_HOST',
    'DB_NAME',
    'JWT_SECRET',
  ];

  const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);

  if (missingVars.length > 0) {
    throw new Error(`필수 환경 변수가 누락되었습니다: ${missingVars.join(', ')}`);
  }

  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    serverUrl: process.env.SERVER_URL || 'http://localhost:3000',
    
    db: {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      name: process.env.DB_NAME || 'book_management',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
    },
    
    redis: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      password: process.env.REDIS_PASSWORD,
    },
    
    jwt: {
      secret: process.env.JWT_SECRET!,
      expire: process.env.JWT_EXPIRE || '7d',
      cookieExpire: parseInt(process.env.JWT_COOKIE_EXPIRE || '7', 10),
    },
    
    security: {
      bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '12', 10),
      rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
      rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    },
    
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    logLevel: process.env.LOG_LEVEL || 'info',
    logDir: process.env.LOG_DIR || './logs',
  };
};

const config = getEnvConfig();

export default config;

