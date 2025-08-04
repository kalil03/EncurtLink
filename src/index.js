require('dotenv').config();
const app = require('./app');
const logger = require('./infrastructure/logger');
const { sequelize } = require('./infrastructure/database');

const PORT = process.env.PORT || 3000;

// Sincronizar modelos com o banco de dados
sequelize.sync({ alter: process.env.NODE_ENV === 'development' })
  .then(() => {
    logger.info('Conexão com o banco de dados estabelecida com sucesso');
    
    // Iniciar o servidor
    app.listen(PORT, () => {
      logger.info(`Servidor rodando na porta ${PORT}`);
      logger.info(`Documentação da API disponível em: http://localhost:${PORT}/api-docs`);
    });
  })
  .catch(err => {
    logger.error('Erro ao conectar com o banco de dados:', err);
    process.exit(1);
  });

// Tratamento de erros não capturados
process.on('uncaughtException', (error) => {
  logger.error('Erro não capturado:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Rejeição não tratada em:', promise, 'razão:', reason);
  process.exit(1);
});