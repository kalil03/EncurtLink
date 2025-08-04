const winston = require('winston');

// Configuração dos níveis de log
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Função para escolher o nível de log baseado no ambiente
const level = () => {
  const env = process.env.NODE_ENV || 'development';
  const isDevelopment = env === 'development';
  return isDevelopment ? 'debug' : 'warn';
};

// Configuração dos formatos de log
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`,
  ),
);

// Configuração dos transportes (destinos) dos logs
const transports = [
  // Logs de console
  new winston.transports.Console(),
  // Logs de erro em arquivo
  new winston.transports.File({
    filename: 'logs/error.log',
    level: 'error',
  }),
  // Todos os logs em arquivo
  new winston.transports.File({ filename: 'logs/all.log' }),
];

// Criação da instância do logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || level(),
  levels,
  format,
  transports,
});

module.exports = logger;