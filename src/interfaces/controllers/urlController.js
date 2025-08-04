const { urlService } = require('../../domain/services');
const logger = require('../../infrastructure/logger');

/**
 * Controlador para gerenciamento de URLs encurtadas
 */
class UrlController {
  /**
   * Cria uma nova URL encurtada
   * @param {Object} req - Requisição Express
   * @param {Object} res - Resposta Express
   * @param {Function} next - Próximo middleware
   */
  async createUrl(req, res, next) {
    try {
      const { originalUrl, expirationDays } = req.body;
      const userId = req.user ? req.user.id : null;

      // Validar dados de entrada
      if (!originalUrl) {
        return res.status(400).json({
          error: 'Dados incompletos',
          details: 'URL original é obrigatória'
        });
      }

      // Criar URL encurtada
      const url = await urlService.createShortUrl(originalUrl, userId, expirationDays);

      // Construir URL completa para o cliente
      const baseUrl = process.env.API_URL || `${req.protocol}://${req.get('host')}`;
      const shortUrl = `${baseUrl}/${url.shortCode}`;

      return res.status(201).json({
        message: 'URL encurtada criada com sucesso',
        url: {
          id: url.id,
          originalUrl: url.originalUrl,
          shortCode: url.shortCode,
          shortUrl,
          expiresAt: url.expiresAt,
          clickCount: url.clickCount
        }
      });
    } catch (error) {
      if (error.name === 'ValidationError') {
        return res.status(400).json({
          error: 'Erro de validação',
          details: error.message
        });
      }
      next(error);
    }
  }

  /**
   * Lista as URLs de um usuário
   * @param {Object} req - Requisição Express
   * @param {Object} res - Resposta Express
   * @param {Function} next - Próximo middleware
   */
  async getUserUrls(req, res, next) {
    try {
      const userId = req.user.id;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;

      // Buscar URLs do usuário
      const result = await urlService.getUserUrls(userId, page, limit);

      // Construir URLs completas para o cliente
      const baseUrl = process.env.API_URL || `${req.protocol}://${req.get('host')}`;
      const urls = result.urls.map(url => ({
        id: url.id,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        shortUrl: `${baseUrl}/${url.shortCode}`,
        expiresAt: url.expiresAt,
        clickCount: url.clickCount,
        createdAt: url.createdAt
      }));

      return res.status(200).json({
        urls,
        pagination: {
          totalItems: result.totalItems,
          totalPages: result.totalPages,
          currentPage: result.currentPage
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Desativa uma URL
   * @param {Object} req - Requisição Express
   * @param {Object} res - Resposta Express
   * @param {Function} next - Próximo middleware
   */
  async deactivateUrl(req, res, next) {
    try {
      const urlId = parseInt(req.params.id);
      const userId = req.user.id;

      // Desativar a URL
      await urlService.deactivateUrl(urlId, userId);

      return res.status(200).json({
        message: 'URL desativada com sucesso'
      });
    } catch (error) {
      if (error.name === 'NotFoundError') {
        return res.status(404).json({
          error: 'Recurso não encontrado',
          details: error.message
        });
      }
      next(error);
    }
  }
}

module.exports = new UrlController();