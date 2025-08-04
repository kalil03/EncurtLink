const jwt = require('jsonwebtoken');
const logger = require('../logger');

/**
 * Middleware para verificar se o usuário está autenticado
 */
const authenticate = (req, res, next) => {
  try {
    // Obter o token do cabeçalho Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ 
        error: 'Não autorizado', 
        details: 'Token de autenticação não fornecido' 
      });
    }

    // Verificar formato do token (Bearer <token>)
    const parts = authHeader.split(' ');
    
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({ 
        error: 'Não autorizado', 
        details: 'Formato de token inválido' 
      });
    }

    const token = parts[1];

    // Verificar e decodificar o token
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        logger.warn(`Falha na autenticação: ${err.message}`);
        
        if (err.name === 'TokenExpiredError') {
          return res.status(401).json({ 
            error: 'Não autorizado', 
            details: 'Token expirado' 
          });
        }
        
        return res.status(401).json({ 
          error: 'Não autorizado', 
          details: 'Token inválido' 
        });
      }

      // Adicionar informações do usuário decodificadas à requisição
      req.user = decoded;
      return next();
    });
  } catch (error) {
    logger.error(`Erro no middleware de autenticação: ${error.message}`);
    return res.status(500).json({ 
      error: 'Erro interno do servidor', 
      details: 'Falha ao processar autenticação' 
    });
  }
};

module.exports = { authenticate };