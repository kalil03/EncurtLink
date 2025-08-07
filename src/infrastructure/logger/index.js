const winston = require('winston');

//níveis de log
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// escolher o nível de log baseado no ambiente
const level = () => {
  const env = process.env.NODE_ENV || 'development';
  const isDevelopment = env === 'development';
  return isDevelopment ? 'debug' : 'warn';
};

//conf dos formatos de log
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`,
  ),
);

// destinos dos logs
const transports = [
  // console
  new winston.transports.Console(),
  // erro em arquivo
  new winston.transports.File({
    filename: 'logs/error.log',
    level: 'error',
  }),
  // todos os logs 
  new winston.transports.File({ filename: 'logs/all.log' }),
];

// instância do logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || level(),
  levels,
  format,
  transports,
});

module.exports = logger;