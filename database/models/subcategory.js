'use strict';
const {
  Model
} = require('sequelize');
const {v4: uuidv4} = require('uuid');
module.exports = (sequelize, DataTypes) => {
  class Subcategory extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Subcategory.init({
    uuid: {
      type: DataTypes.UUID,
      defaultValue: uuidv4(),
      allowNull: false
    },
    category: {
      type: DataTypes.STRING,
      allowNull: true
    },
    subCategory	: {
      type: DataTypes.STRING,
      allowNull: true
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
    tableName: 'tbl_subcategories',
    modelName: 'Subcategory',
  });
  return Subcategory;
};