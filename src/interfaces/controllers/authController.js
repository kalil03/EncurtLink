const { authService } = require('../../domain/services');
const logger = require('../../infrastructure/logger');

/**
 * Controlador para autenticação e gerenciamento de usuários
 */
class AuthController {
  /**
   * Registra um novo usuário
   * @param {Object} req - Requisição Express
   * @param {Object} res - Resposta Express
   * @param {Function} next - Próximo middleware
   */
  async register(req, res, next) {
    try {
      const { name, email, password } = req.body;

      // Validar dados de entrada
      if (!name || !email || !password) {
        return res.status(400).json({
          error: 'Dados incompletos',
          details: 'Nome, email e senha são obrigatórios'
        });
      }

      // Registrar o usuário
      const user = await authService.register({ name, email, password });

      return res.status(201).json({
        message: 'Usuário registrado com sucesso',
        user
      });
    } catch (error) {
      if (error.name === 'ConflictError') {
        return res.status(409).json({
          error: 'Conflito',
          details: error.message
        });
      }
      next(error);
    }
  }

  /**
   * Autentica um usuário
   * @param {Object} req - Requisição Express
   * @param {Object} res - Resposta Express
   * @param {Function} next - Próximo middleware
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Validar dados de entrada
      if (!email || !password) {
        return res.status(400).json({
          error: 'Dados incompletos',
          details: 'Email e senha são obrigatórios'
        });
      }

      // Autenticar o usuário
      const { user, token } = await authService.login(email, password);

      return res.status(200).json({
        message: 'Autenticação realizada com sucesso',
        user,
        token
      });
    } catch (error) {
      if (error.name === 'UnauthorizedError') {
        return res.status(401).json({
          error: 'Não autorizado',
          details: error.message
        });
      }
      next(error);
    }
  }

  /**
   * Obtém o perfil do usuário autenticado
   * @param {Object} req - Requisição Express
   * @param {Object} res - Resposta Express
   * @param {Function} next - Próximo middleware
   */
  async getProfile(req, res, next) {
    try {
      const userId = req.user.id;

      // Buscar o usuário
      const user = await authService.getUserById(userId);

      return res.status(200).json({ user });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Atualiza o perfil do usuário autenticado
   * @param {Object} req - Requisição Express
   * @param {Object} res - Resposta Express
   * @param {Function} next - Próximo middleware
   */
  async updateProfile(req, res, next) {
    try {
      const userId = req.user.id;
      const { name, email, password } = req.body;

      // Validar dados de entrada
      if (!name && !email && !password) {
        return res.status(400).json({
          error: 'Dados incompletos',
          details: 'Pelo menos um campo deve ser fornecido para atualização'
        });
      }

      // Preparar dados para atualização
      const updateData = {};
      if (name) updateData.name = name;
      if (email) updateData.email = email;
      if (password) updateData.password = password;

      // Atualizar o usuário
      const user = await authService.updateUser(userId, updateData);

      return res.status(200).json({
        message: 'Perfil atualizado com sucesso',
        user
      });
    } catch (error) {
      if (error.name === 'ConflictError') {
        return res.status(409).json({
          error: 'Conflito',
          details: error.message
        });
      }
      next(error);
    }
  }
}

module.exports = new AuthController();