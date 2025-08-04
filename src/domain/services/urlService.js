const { nanoid } = require('nanoid');
const { Url } = require('../models');
const { Op } = require('sequelize');
const logger = require('../../infrastructure/logger');

/**
 * Serviço para gerenciamento de URLs encurtadas
 */
class UrlService {
  /**
   * Cria uma nova URL encurtada
   * @param {string} originalUrl - URL original
   * @param {number} userId - ID do usuário (opcional)
   * @param {number} expirationDays - Dias até a expiração
   * @returns {Promise<Object>} - URL encurtada criada
   */
  async createShortUrl(originalUrl, userId = null, expirationDays = null) {
    try {
      // Validar URL
      if (!this._isValidUrl(originalUrl)) {
        const error = new Error('URL inválida');
        error.name = 'ValidationError';
        throw error;
      }

      // Gerar código curto único
      const shortCode = await this._generateUniqueShortCode();
      
      // Calcular data de expiração
      const days = expirationDays || process.env.URL_EXPIRATION_DAYS || 30;
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + parseInt(days));

      // Criar URL encurtada
      const url = await Url.create({
        originalUrl,
        shortCode,
        expiresAt,
        userId: userId || null
      });

      logger.info(`Nova URL encurtada criada: ${shortCode} para ${originalUrl}`);
      return url;
    } catch (error) {
      logger.error(`Erro ao criar URL encurtada: ${error.message}`);
      throw error;
    }
  }

  /**
   * Busca uma URL pelo código curto
   * @param {string} shortCode - Código curto da URL
   * @returns {Promise<Object>} - URL encontrada
   */
  async getUrlByShortCode(shortCode) {
    try {
      const url = await Url.findOne({
        where: {
          shortCode,
          active: true,
          expiresAt: {
            [Op.gt]: new Date() // Não expirada
          }
        }
      });

      if (!url) {
        const error = new Error('URL não encontrada ou expirada');
        error.name = 'NotFoundError';
        throw error;
      }

      return url;
    } catch (error) {
      logger.error(`Erro ao buscar URL pelo código ${shortCode}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Incrementa o contador de cliques de uma URL
   * @param {number} urlId - ID da URL
   * @returns {Promise<void>}
   */
  async incrementClickCount(urlId) {
    try {
      await Url.increment('clickCount', { where: { id: urlId } });
    } catch (error) {
      logger.error(`Erro ao incrementar contador de cliques: ${error.message}`);
      throw error;
    }
  }

  /**
   * Lista URLs de um usuário
   * @param {number} userId - ID do usuário
   * @param {number} page - Número da página
   * @param {number} limit - Limite de itens por página
   * @returns {Promise<Object>} - Lista paginada de URLs
   */
  async getUserUrls(userId, page = 1, limit = 10) {
    try {
      const offset = (page - 1) * limit;
      
      const { count, rows } = await Url.findAndCountAll({
        where: { userId },
        limit,
        offset,
        order: [['createdAt', 'DESC']]
      });

      return {
        urls: rows,
        totalItems: count,
        totalPages: Math.ceil(count / limit),
        currentPage: page
      };
    } catch (error) {
      logger.error(`Erro ao listar URLs do usuário ${userId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Desativa uma URL
   * @param {number} urlId - ID da URL
   * @param {number} userId - ID do usuário
   * @returns {Promise<boolean>} - Sucesso da operação
   */
  async deactivateUrl(urlId, userId) {
    try {
      const url = await Url.findOne({
        where: { id: urlId, userId }
      });

      if (!url) {
        const error = new Error('URL não encontrada ou não pertence ao usuário');
        error.name = 'NotFoundError';
        throw error;
      }

      url.active = false;
      await url.save();

      logger.info(`URL ${url.shortCode} desativada pelo usuário ${userId}`);
      return true;
    } catch (error) {
      logger.error(`Erro ao desativar URL ${urlId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Gera um código curto único
   * @returns {Promise<string>} - Código curto gerado
   * @private
   */
  async _generateUniqueShortCode() {
    const length = parseInt(process.env.SHORT_URL_LENGTH) || 6;
    let shortCode;
    let isUnique = false;

    while (!isUnique) {
      shortCode = nanoid(length);
      // Verificar se o código já existe
      const existingUrl = await Url.findOne({ where: { shortCode } });
      isUnique = !existingUrl;
    }

    return shortCode;
  }

  /**
   * Valida se uma string é uma URL válida
   * @param {string} url - URL a ser validada
   * @returns {boolean} - Se a URL é válida
   * @private
   */
  _isValidUrl(url) {
    try {
      new URL(url);
      return true;
    } catch (error) {
      return false;
    }
  }
}

module.exports = new UrlService();