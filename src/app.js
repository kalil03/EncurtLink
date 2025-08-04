const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./infrastructure/swagger');
const logger = require('./infrastructure/logger');
const errorHandler = require('./infrastructure/middlewares/errorHandler');

// Importação das rotas
const urlRoutes = require('./interfaces/routes/urlRoutes');
const authRoutes = require('./interfaces/routes/authRoutes');
const statsRoutes = require('./interfaces/routes/statsRoutes');

const app = express();

// Configuração de segurança
app.use(helmet());

// Configuração de CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Configuração de rate limiting
const limiter = rateLimit({
  windowMs: eval(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutos por padrão
  max: process.env.RATE_LIMIT_MAX || 100, // limite de 100 requisições por janela
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Muitas requisições deste IP, por favor tente novamente após alguns minutos'
});

// Aplicar rate limiting a todas as requisições
app.use(limiter);

// Configuração de logs de requisições HTTP
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));

// Parsers para o corpo da requisição
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rota de saúde para verificar se o serviço está funcionando
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date() });
});

// Configuração do Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/urls', urlRoutes);
app.use('/api/stats', statsRoutes);

// Rota de redirecionamento para URLs encurtadas
app.get('/:shortCode', require('./interfaces/controllers/redirectController').redirect);

// Middleware de tratamento de erros
app.use(errorHandler);

// Middleware para rotas não encontradas
app.use((req, res) => {
  res.status(404).json({ message: 'Rota não encontrada' });
});

module.exports = app;