'use strict';
const {
  Model
} = require('sequelize');
const { v4: uuidv4 } = require('uuid');
module.exports = (sequelize, DataTypes) => {
  class Contract extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Contract.hasMany(models.Document, {foreignKey: 'contractId'});
    }
  }
  Contract.init({
    uuid: {
      type: DataTypes.UUID,
      defaultValue: uuidv4().slice(0, 10),
      allowNull: false
    },
    supplierName:{
        type: DataTypes.STRING,
        allowNull: true
    },
    typeOfContract:{
        type:DataTypes.STRING,
        allowNull:true
    },
    description:{
      type:DataTypes.STRING,
      allowNull:true
    },
    startDate:{
        type:DataTypes.DATEONLY,
        allowNull:true
    },
    endDate:{
        type:DataTypes.DATEONLY,
        allowNull:true
    },
    createdAt: {
      allowNull: false,
      type: DataTypes.DATEONLY
    },
    is_deleted:{
      type:DataTypes.INTEGER,
      allowNull:true,
      defaultValue:0
    },
    updatedAt: {
      allowNull: false,
      type: DataTypes.DATEONLY
    }
  }, {
    sequelize,
    tableName: 'tbl_contracts',
    modelName: 'Contract',
  });
  return Contract;
};