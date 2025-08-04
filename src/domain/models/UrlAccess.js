const { DataTypes } = require('sequelize');
const { sequelize } = require('../../infrastructure/database');
const Url = require('./Url');

/**
 * @swagger
 * components:
 *   schemas:
 *     UrlAccess:
 *       type: object
 *       required:
 *         - urlId
 *         - ipAddress
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único do acesso
 *         urlId:
 *           type: integer
 *           description: ID da URL acessada
 *         ipAddress:
 *           type: string
 *           description: Endereço IP do visitante
 *         userAgent:
 *           type: string
 *           description: User-Agent do navegador do visitante
 *         browser:
 *           type: string
 *           description: Navegador utilizado
 *         os:
 *           type: string
 *           description: Sistema operacional utilizado
 *         device:
 *           type: string
 *           description: Tipo de dispositivo utilizado
 *         referer:
 *           type: string
 *           description: URL de origem do visitante
 *         country:
 *           type: string
 *           description: País de origem do acesso
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Data e hora do acesso
 */
const UrlAccess = sequelize.define('UrlAccess', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  urlId: {
    type: DataTypes.INTEGER,
    references: {
      model: Url,
      key: 'id'
    },
    allowNull: false
  },
  ipAddress: {
    type: DataTypes.STRING,
    allowNull: false
  },
  userAgent: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  browser: {
    type: DataTypes.STRING,
    allowNull: true
  },
  os: {
    type: DataTypes.STRING,
    allowNull: true
  },
  device: {
    type: DataTypes.STRING,
    allowNull: true
  },
  referer: {
    type: DataTypes.STRING(2048),
    allowNull: true
  },
  country: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

// Relacionamento com a URL
UrlAccess.belongsTo(Url, { foreignKey: 'urlId', as: 'url' });
Url.hasMany(UrlAccess, { foreignKey: 'urlId', as: 'accesses' });

module.exports = UrlAccess;