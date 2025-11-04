'use strict';
const {
  Model
} = require('sequelize');
const { v4: uuidv4 } = require('uuid');
module.exports = (sequelize, DataTypes) => {
  class PurchaseOrder extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      PurchaseOrder.belongsTo(models.Supplier, {foreignKey: "supplierId"});
      PurchaseOrder.hasMany(models.Invoice, {foreignKey: "poId"});
    }
  }
  PurchaseOrder.init({
    uuid: {
      type: DataTypes.UUID,
      defaultValue: uuidv4(),
      allowNull: false
    },
    poNo: {
      type: DataTypes.STRING,
      allowNull: false
    },
    poValue: {
      type: DataTypes.STRING,
      allowNull: false
    },
    poDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    poDeliveryDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    poDescription: {
      type: DataTypes.STRING,
      allowNull: true
    },
    poDeliveryLocation: {
      type: DataTypes.STRING,
      allowNull: true
    },
    poDeliveryStatus: {
      type: DataTypes.STRING,
      allowNull: true
    },
    supplierId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    hsnSacCode: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    price: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
  
    status: {
      type: DataTypes.STRING,
      defaultValue: 1,
      allowNull: true
    },
    is_deleted:{
      type:DataTypes.INTEGER,
      allowNull:true,
      defaultValue:0
    },
    intransitdate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    outofdeliverydate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    delivereddate: {
      type: DataTypes.DATEONLY,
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
    tableName: 'tbl_purchase_orders',
    modelName: 'PurchaseOrder',
  });
  return PurchaseOrder;
};