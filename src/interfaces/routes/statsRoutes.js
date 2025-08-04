const express = require('express');
const { statsController } = require('../controllers');
const { authenticate } = require('../../infrastructure/middlewares/authMiddleware');

const router = express.Router();

/**
 * @swagger
 * /api/stats/urls/{id}:
 *   get:
 *     summary: Obtém estatísticas de uma URL específica
 *     tags: [Estatísticas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID da URL
 *     responses:
 *       200:
 *         description: Estatísticas da URL
 *       401:
 *         description: Não autorizado
 *       404:
 *         description: URL não encontrada
 *       500:
 *         description: Erro interno do servidor
 */
router.get('/urls/:id', authenticate, statsController.getUrlStats);

/**
 * @swagger
 * /api/stats/user:
 *   get:
 *     summary: Obtém estatísticas gerais do usuário
 *     tags: [Estatísticas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estatísticas do usuário
 *       401:
 *         description: Não autorizado
 *       500:
 *         description: Erro interno do servidor
 */
router.get('/user', authenticate, statsController.getUserStats);

module.exports = router;