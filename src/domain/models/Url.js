const { DataTypes } = require('sequelize');
const { sequelize } = require('../../infrastructure/database');
const User = require('./User');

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

//relacionamento com o usuario
Url.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Url, { foreignKey: 'userId', as: 'urls' });

module.exports = Url;