const jwt = require('jsonwebtoken');
const { User } = require('../models');
const logger = require('../../infrastructure/logger');


 // serviço para autenticação e gerenciamento de usuários
class AuthService {
  async register(userData) {
    try {
      // verificar se o email já está em uso
      const existingUser = await User.findOne({ where: { email: userData.email } });
      
      if (existingUser) {
        const error = new Error('Email já está em uso');
        error.name = 'ConflictError';
        throw error;
      }

      // criar o usuário
      const user = await User.create(userData);
      
      // remover a senha do objeto retornado
      const userWithoutPassword = this._sanitizeUser(user);
      
      logger.info(`Novo usuário registrado: ${user.email}`);
      return userWithoutPassword;
    } catch (error) {
      logger.error(`Erro ao registrar usuário: ${error.message}`);
      throw error;
    }
  }

  async login(email, password) {
    try {
      // buscar o usuário pelo email
      const user = await User.findOne({ where: { email } });
      
      if (!user) {
        const error = new Error('Credenciais inválidas');
        error.name = 'UnauthorizedError';
        throw error;
      }

      // verificar a senha
      const isPasswordValid = await user.checkPassword(password);
      
      if (!isPasswordValid) {
        const error = new Error('Credenciais inválidas');
        error.name = 'UnauthorizedError';
        throw error;
      }

      // gerar token JWT
      const token = this._generateToken(user);
      
      // remover a senha do objeto retornado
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

   //busca um usuário pelo ID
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
  //atualiza os dados de um usuário
  async updateUser(userId, userData) {
    try {
      const user = await User.findByPk(userId);
      
      if (!user) {
        const error = new Error('Usuário não encontrado');
        error.name = 'NotFoundError';
        throw error;
      }

      // verificar se está tentando atualizar o email para um que ja existe
      if (userData.email && userData.email !== user.email) {
        const existingUser = await User.findOne({ where: { email: userData.email } });
        
        if (existingUser) {
          const error = new Error('Email já está em uso');
          error.name = 'ConflictError';
          throw error;
        }
      }

      // atualizar os dados
      await user.update(userData);
      
      logger.info(`Usuário ${userId} atualizado`);
      return this._sanitizeUser(user);
    } catch (error) {
      logger.error(`Erro ao atualizar usuário ${userId}: ${error.message}`);
      throw error;
    }
  }

    //gera um token JWT para o usuário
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

  //remove dados sensíveis do objeto de usuário
  _sanitizeUser(user) {
    const userObject = user.toJSON();
    delete userObject.password;
    return userObject;
  }
}

module.exports = new AuthService();









