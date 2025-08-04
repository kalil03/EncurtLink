const { urlService } = require('../../domain/services');
const { statsService } = require('../../domain/services');
const logger = require('../../infrastructure/logger');

/**
 * Controlador para redirecionamento de URLs encurtadas
 */
class RedirectController {
  /**
   * Redireciona para a URL original a partir do código curto
   * @param {Object} req - Requisição Express
   * @param {Object} res - Resposta Express
   * @param {Function} next - Próximo middleware
   */
  async redirect(req, res, next) {
    try {
      const { shortCode } = req.params;

      // Buscar a URL pelo código curto
      const url = await urlService.getUrlByShortCode(shortCode);

      // Incrementar o contador de cliques (assíncrono, não bloqueia o redirecionamento)
      urlService.incrementClickCount(url.id)
        .catch(err => logger.error(`Erro ao incrementar contador: ${err.message}`));

      // Registrar o acesso (assíncrono, não bloqueia o redirecionamento)
      const accessData = {
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent'],
        referer: req.headers.referer || req.headers.referrer || 'Direto'
      };

      statsService.registerAccess(url.id, accessData)
        .catch(err => logger.error(`Erro ao registrar acesso: ${err.message}`));

      // Redirecionar para a URL original
      return res.redirect(url.originalUrl);
    } catch (error) {
      if (error.name === 'NotFoundError') {
        // Redirecionar para a página inicial ou exibir uma página de erro
        return res.status(404).render('error', { 
          message: 'URL não encontrada ou expirada' 
        });
      }
      next(error);
    }
  }
}

module.exports = new RedirectController();