'use strict';
const {
  Model
} = require('sequelize');
const {v4: uuidv4} = require('uuid');
module.exports = (sequelize, DataTypes) => {
  class Document extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Document.init({
    uuid: {
      type: DataTypes.UUID,
      defaultValue: uuidv4(),
      allowNull: false
    },
    invoiceId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue:null
    },
    supplierId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue:null
    },
    contractId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue:null
    },
    documentType: {
      type: DataTypes.STRING,
      allowNull: false
    },
    documentName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    documentPath: {
      type: DataTypes.STRING,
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
    tableName: 'tbl_documents',
    modelName: 'Document',
  });
  return Document;
};