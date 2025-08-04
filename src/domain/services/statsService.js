const { UrlAccess, Url } = require('../models');
const { sequelize } = require('../../infrastructure/database');
const { Op } = require('sequelize');
const logger = require('../../infrastructure/logger');
const UAParser = require('ua-parser-js');

/**
 * Serviço para gerenciamento de estatísticas de acesso às URLs
 */
class StatsService {
  /**
   * Registra um novo acesso a uma URL
   * @param {number} urlId - ID da URL acessada
   * @param {Object} accessData - Dados do acesso
   * @returns {Promise<Object>} - Acesso registrado
   */
  async registerAccess(urlId, accessData) {
    try {
      // Extrair informações do user-agent
      const userAgentInfo = this._parseUserAgent(accessData.userAgent);
      
      // Criar o registro de acesso
      const access = await UrlAccess.create({
        urlId,
        ipAddress: accessData.ipAddress,
        userAgent: accessData.userAgent,
        browser: userAgentInfo.browser,
        os: userAgentInfo.os,
        device: userAgentInfo.device,
        referer: accessData.referer,
        country: accessData.country || 'Desconhecido'
      });

      logger.info(`Novo acesso registrado para URL ID ${urlId} de IP ${accessData.ipAddress}`);
      return access;
    } catch (error) {
      logger.error(`Erro ao registrar acesso: ${error.message}`);
      throw error;
    }
  }

  /**
   * Obtém estatísticas de uma URL específica
   * @param {number} urlId - ID da URL
   * @param {number} userId - ID do usuário (para verificação de propriedade)
   * @returns {Promise<Object>} - Estatísticas da URL
   */
  async getUrlStats(urlId, userId) {
    try {
      // Verificar se a URL pertence ao usuário
      const url = await Url.findOne({
        where: { id: urlId, userId }
      });

      if (!url) {
        const error = new Error('URL não encontrada ou não pertence ao usuário');
        error.name = 'NotFoundError';
        throw error;
      }

      // Obter contagem total de acessos
      const totalClicks = url.clickCount;

      // Obter estatísticas por navegador
      const browserStats = await UrlAccess.findAll({
        attributes: [
          'browser',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: { urlId },
        group: ['browser'],
        order: [[sequelize.literal('count'), 'DESC']]
      });

      // Obter estatísticas por sistema operacional
      const osStats = await UrlAccess.findAll({
        attributes: [
          'os',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: { urlId },
        group: ['os'],
        order: [[sequelize.literal('count'), 'DESC']]
      });

      // Obter estatísticas por dispositivo
      const deviceStats = await UrlAccess.findAll({
        attributes: [
          'device',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: { urlId },
        group: ['device'],
        order: [[sequelize.literal('count'), 'DESC']]
      });

      // Obter estatísticas por país
      const countryStats = await UrlAccess.findAll({
        attributes: [
          'country',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: { urlId },
        group: ['country'],
        order: [[sequelize.literal('count'), 'DESC']]
      });

      // Obter estatísticas por data (últimos 30 dias)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const dailyStats = await UrlAccess.findAll({
        attributes: [
          [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: { 
          urlId,
          createdAt: { [Op.gte]: thirtyDaysAgo }
        },
        group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
        order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'ASC']]
      });

      return {
        url: {
          id: url.id,
          shortCode: url.shortCode,
          originalUrl: url.originalUrl,
          createdAt: url.createdAt,
          expiresAt: url.expiresAt
        },
        totalClicks,
        browserStats,
        osStats,
        deviceStats,
        countryStats,
        dailyStats
      };
    } catch (error) {
      logger.error(`Erro ao obter estatísticas da URL ${urlId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Obtém estatísticas gerais de todas as URLs de um usuário
   * @param {number} userId - ID do usuário
   * @returns {Promise<Object>} - Estatísticas gerais
   */
  async getUserStats(userId) {
    try {
      // Obter todas as URLs do usuário
      const urls = await Url.findAll({
        where: { userId },
        attributes: ['id', 'shortCode', 'originalUrl', 'clickCount', 'createdAt', 'expiresAt']
      });

      // Calcular total de cliques
      const totalClicks = urls.reduce((sum, url) => sum + url.clickCount, 0);

      // Obter URLs mais clicadas
      const topUrls = [...urls].sort((a, b) => b.clickCount - a.clickCount).slice(0, 5);

      // Obter estatísticas gerais por navegador
      const urlIds = urls.map(url => url.id);
      
      const browserStats = await UrlAccess.findAll({
        attributes: [
          'browser',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: { urlId: { [Op.in]: urlIds } },
        group: ['browser'],
        order: [[sequelize.literal('count'), 'DESC']],
        limit: 5
      });

      // Obter estatísticas por data (últimos 30 dias)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const dailyStats = await UrlAccess.findAll({
        attributes: [
          [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: { 
          urlId: { [Op.in]: urlIds },
          createdAt: { [Op.gte]: thirtyDaysAgo }
        },
        group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
        order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'ASC']]
      });

      return {
        totalUrls: urls.length,
        totalClicks,
        topUrls,
        browserStats,
        dailyStats
      };
    } catch (error) {
      logger.error(`Erro ao obter estatísticas do usuário ${userId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Extrai informações do user-agent
   * @param {string} userAgentString - String do user-agent
   * @returns {Object} - Informações extraídas
   * @private
   */
  _parseUserAgent(userAgentString) {
    if (!userAgentString) {
      return {
        browser: 'Desconhecido',
        os: 'Desconhecido',
        device: 'Desconhecido'
      };
    }

    const parser = new UAParser(userAgentString);
    const result = parser.getResult();

    return {
      browser: result.browser.name || 'Desconhecido',
      os: result.os.name || 'Desconhecido',
      device: result.device.type || 'Desktop' // Assume Desktop se não for detectado
    };
  }
}

module.exports = new StatsService();