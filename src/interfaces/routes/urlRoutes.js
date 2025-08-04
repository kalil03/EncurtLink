const express = require('express');
const { urlController } = require('../controllers');
const { authenticate } = require('../../infrastructure/middlewares/authMiddleware');

const router = express.Router();

/**
 * @swagger
 * /api/urls:
 *   post:
 *     summary: Cria uma nova URL encurtada
 *     tags: [URLs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - originalUrl
 *             properties:
 *               originalUrl:
 *                 type: string
 *                 format: uri
 *                 description: URL original a ser encurtada
 *               expirationDays:
 *                 type: integer
 *                 description: Dias até a expiração da URL (opcional)
 *     responses:
 *       201:
 *         description: URL encurtada criada com sucesso
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Não autorizado
 *       500:
 *         description: Erro interno do servidor
 */
router.post('/', authenticate, urlController.createUrl);

/**
 * @swagger
 * /api/urls:
 *   get:
 *     summary: Lista as URLs do usuário autenticado
 *     tags: [URLs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número da página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Itens por página
 *     responses:
 *       200:
 *         description: Lista de URLs do usuário
 *       401:
 *         description: Não autorizado
 *       500:
 *         description: Erro interno do servidor
 */
router.get('/', authenticate, urlController.getUserUrls);

/**
 * @swagger
 * /api/urls/{id}:
 *   delete:
 *     summary: Desativa uma URL
 *     tags: [URLs]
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
 *         description: URL desativada com sucesso
 *       401:
 *         description: Não autorizado
 *       404:
 *         description: URL não encontrada
 *       500:
 *         description: Erro interno do servidor
 */
router.delete('/:id', authenticate, urlController.deactivateUrl);

module.exports = router;