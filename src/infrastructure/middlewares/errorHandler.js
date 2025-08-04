const logger = require('../logger');

/**
 * Middleware para tratamento centralizado de erros
 */
const errorHandler = (err, req, res, next) => {
  // Log do erro
  logger.error(`${err.name}: ${err.message}\nStack: ${err.stack}`);

  // Erros de validação
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Erro de validação',
      details: err.message
    });
  }

  // Erros de autenticação
  if (err.name === 'UnauthorizedError' || err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Não autorizado',
      details: 'Token inválido ou expirado'
    });
  }

  // Erros de acesso não permitido
  if (err.name === 'ForbiddenError') {
    return res.status(403).json({
      error: 'Acesso negado',
      details: err.message
    });
  }

  // Erros de recurso não encontrado
  if (err.name === 'NotFoundError') {
    return res.status(404).json({
      error: 'Recurso não encontrado',
      details: err.message
    });
  }

  // Erros de conflito
  if (err.name === 'ConflictError') {
    return res.status(409).json({
      error: 'Conflito',
      details: err.message
    });
  }

  // Erros do Sequelize
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      error: 'Erro de validação do banco de dados',
      details: err.errors.map(e => e.message)
    });
  }

  // Erro padrão para outros casos
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' 
    ? 'Erro interno do servidor' 
    : err.message || 'Algo deu errado';

  return res.status(statusCode).json({
    error: message,
    details: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};

module.exports = errorHandler;