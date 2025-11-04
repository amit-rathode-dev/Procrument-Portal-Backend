'use strict';
const {
  Model
} = require('sequelize');
const {v4: uuidv4} = require('uuid');
module.exports = (sequelize, DataTypes) => {
  class Auth extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Auth.init({
    uuid: {
      type: DataTypes.UUID,
      defaultValue: uuidv4(),
      allowNull: false
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    accountType: {
      type: DataTypes.STRING,
      allowNull: false
    },
    accountId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    createdAt: {
      allowNull: false,
      type: DataTypes.DATEONLY
    },
    updatedAt: {
      allowNull: false,
      type: DataTypes.DATEONLY
    }
  }, {
    sequelize,
    tableName: 'tbl_auths',
    modelName: 'Auth',
  });
  return Auth;
};