const { DataTypes } = require('sequelize');
const { sequelize } = require('../../infrastructure/database');
const User = require('./User');

/**
 * @swagger
 * components:
 *   schemas:
 *     Url:
 *       type: object
 *       required:
 *         - originalUrl
 *         - shortCode
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único da URL
 *         originalUrl:
 *           type: string
 *           description: URL original
 *         shortCode:
 *           type: string
 *           description: Código curto para a URL
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           description: Data de expiração da URL
 *         userId:
 *           type: integer
 *           description: ID do usuário que criou a URL
 *         clickCount:
 *           type: integer
 *           description: Contador de cliques na URL
 *         active:
 *           type: boolean
 *           description: Indica se a URL está ativa
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Data de criação da URL
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Data da última atualização da URL
 */
const Url = sequelize.define('Url', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  originalUrl: {
    type: DataTypes.STRING(2048),
    allowNull: false,
    validate: {
      isUrl: {
        msg: 'URL inválida'
      }
    }
  },
  shortCode: {
    type: DataTypes.STRING(10),
    allowNull: false,
    unique: true
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    references: {
      model: User,
      key: 'id'
    },
    allowNull: true // Permite URLs anônimas
  },
  clickCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
});

// Relacionamento com o usuário
Url.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Url, { foreignKey: 'userId', as: 'urls' });

module.exports = Url;