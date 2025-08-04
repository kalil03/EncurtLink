const { statsService } = require('../../domain/services');
const logger = require('../../infrastructure/logger');

/**
 * Controlador para estatísticas de URLs
 */
class StatsController {
  /**
   * Obtém estatísticas de uma URL específica
   * @param {Object} req - Requisição Express
   * @param {Object} res - Resposta Express
   * @param {Function} next - Próximo middleware
   */
  async getUrlStats(req, res, next) {
    try {
      const urlId = parseInt(req.params.id);
      const userId = req.user.id;

      // Buscar estatísticas da URL
      const stats = await statsService.getUrlStats(urlId, userId);

      // Construir URL completa para o cliente
      const baseUrl = process.env.API_URL || `${req.protocol}://${req.get('host')}`;
      stats.url.shortUrl = `${baseUrl}/${stats.url.shortCode}`;

      return res.status(200).json(stats);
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

  /**
   * Obtém estatísticas gerais de todas as URLs do usuário
   * @param {Object} req - Requisição Express
   * @param {Object} res - Resposta Express
   * @param {Function} next - Próximo middleware
   */
  async getUserStats(req, res, next) {
    try {
      const userId = req.user.id;

      // Buscar estatísticas do usuário
      const stats = await statsService.getUserStats(userId);

      // Construir URLs completas para o cliente
      const baseUrl = process.env.API_URL || `${req.protocol}://${req.get('host')}`;
      stats.topUrls = stats.topUrls.map(url => ({
        ...url.toJSON(),
        shortUrl: `${baseUrl}/${url.shortCode}`
      }));

      return res.status(200).json(stats);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new StatsController();