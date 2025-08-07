const { DataTypes } = require('sequelize');
const { sequelize } = require('../../infrastructure/database');
const Url = require('./Url');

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

// relacionamento com a URL
UrlAccess.belongsTo(Url, { foreignKey: 'urlId', as: 'url' });
Url.hasMany(UrlAccess, { foreignKey: 'urlId', as: 'accesses' });

module.exports = UrlAccess;