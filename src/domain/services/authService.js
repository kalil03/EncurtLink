const jwt = require('jsonwebtoken');
const { User } = require('../models');
const logger = require('../../infrastructure/logger');

/**
 * Serviço para autenticação e gerenciamento de usuários
 */
class AuthService {
  /**
   * Registra um novo usuário
   * @param {Object} userData - Dados do usuário
   * @returns {Promise<Object>} - Usuário criado
   */
  async register(userData) {
    try {
      // Verificar se o email já está em uso
      const existingUser = await User.findOne({ where: { email: userData.email } });
      
      if (existingUser) {
        const error = new Error('Email já está em uso');
        error.name = 'ConflictError';
        throw error;
      }

      // Criar o usuário
      const user = await User.create(userData);
      
      // Remover a senha do objeto retornado
      const userWithoutPassword = this._sanitizeUser(user);
      
      logger.info(`Novo usuário registrado: ${user.email}`);
      return userWithoutPassword;
    } catch (error) {
      logger.error(`Erro ao registrar usuário: ${error.message}`);
      throw error;
    }
  }

  /**
   * Autentica um usuário e gera um token JWT
   * @param {string} email - Email do usuário
   * @param {string} password - Senha do usuário
   * @returns {Promise<Object>} - Dados do usuário e token
   */
  async login(email, password) {
    try {
      // Buscar o usuário pelo email
      const user = await User.findOne({ where: { email } });
      
      if (!user) {
        const error = new Error('Credenciais inválidas');
        error.name = 'UnauthorizedError';
        throw error;
      }

      // Verificar a senha
      const isPasswordValid = await user.checkPassword(password);
      
      if (!isPasswordValid) {
        const error = new Error('Credenciais inválidas');
        error.name = 'UnauthorizedError';
        throw error;
      }

      // Gerar token JWT
      const token = this._generateToken(user);
      
      // Remover a senha do objeto retornado
      const userWithoutPassword = this._sanitizeUser(user);
      
      logger.info(`Usuário autenticado: ${user.email}`);
      return {
        user: userWithoutPassword,
        token
      };
    } catch (error) {
      logger.error(`Erro ao autenticar usuário: ${error.message}`);
      throw error;
    }
  }

  /**
   * Busca um usuário pelo ID
   * @param {number} userId - ID do usuário
   * @returns {Promise<Object>} - Dados do usuário
   */
  async getUserById(userId) {
    try {
      const user = await User.findByPk(userId);
      
      if (!user) {
        const error = new Error('Usuário não encontrado');
        error.name = 'NotFoundError';
        throw error;
      }
      
      return this._sanitizeUser(user);
    } catch (error) {
      logger.error(`Erro ao buscar usuário ${userId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Atualiza os dados de um usuário
   * @param {number} userId - ID do usuário
   * @param {Object} userData - Novos dados do usuário
   * @returns {Promise<Object>} - Usuário atualizado
   */
  async updateUser(userId, userData) {
    try {
      const user = await User.findByPk(userId);
      
      if (!user) {
        const error = new Error('Usuário não encontrado');
        error.name = 'NotFoundError';
        throw error;
      }

      // Verificar se está tentando atualizar o email para um que já existe
      if (userData.email && userData.email !== user.email) {
        const existingUser = await User.findOne({ where: { email: userData.email } });
        
        if (existingUser) {
          const error = new Error('Email já está em uso');
          error.name = 'ConflictError';
          throw error;
        }
      }

      // Atualizar os dados
      await user.update(userData);
      
      logger.info(`Usuário ${userId} atualizado`);
      return this._sanitizeUser(user);
    } catch (error) {
      logger.error(`Erro ao atualizar usuário ${userId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Gera um token JWT para o usuário
   * @param {Object} user - Usuário
   * @returns {string} - Token JWT
   * @private
   */
  _generateToken(user) {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role
    };

    return jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRATION || '24h' }
    );
  }

  /**
   * Remove dados sensíveis do objeto de usuário
   * @param {Object} user - Usuário
   * @returns {Object} - Usuário sem dados sensíveis
   * @private
   */
  _sanitizeUser(user) {
    const userObject = user.toJSON();
    delete userObject.password;
    return userObject;
  }
}

module.exports = new AuthService();