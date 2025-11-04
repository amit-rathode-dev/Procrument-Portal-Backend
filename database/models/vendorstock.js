'use strict';
const {
  Model
} = require('sequelize');
const {v4: uuidv4} = require('uuid');
module.exports = (sequelize, DataTypes) => {
  class VendorStock extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
       // VendorStock.hasMany(models.Supplier, {foreignKey: 'supplierId'});
    }
  }
  VendorStock.init({
    uuid: {
      type: DataTypes.UUID,
      defaultValue: uuidv4(),
      allowNull: false
    },
    vendorId:{
        type: DataTypes.INTEGER,
        allowNull: false
    },
    supplierName:{
      type:DataTypes.STRING,
      allowNull:true
    },
    itemName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    category: {
      type: DataTypes.STRING,
      allowNull: true
    },
    subCategory: {
      type: DataTypes.STRING,
      allowNull: true
    },
 
    itemCode: {
      type: DataTypes.STRING,
      allowNull: true
    },
    price: {
      type: DataTypes.STRING,
      allowNull: true
    },
    currency: {
      type: DataTypes.STRING,
      allowNull: true
    },
    
    validTillDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    stockQuantity: {
      type: DataTypes.STRING,
      allowNull: true
    },
    manufacturer: {
      type: DataTypes.STRING,
      allowNull: true
    }, 
    model: {
      type: DataTypes.STRING,
      allowNull: true
    },
    make: {
      type: DataTypes.STRING,
      allowNull: true
    },
    desc: {
        type: DataTypes.STRING,
       allowNull: true
    },
    addedby: {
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
    },
    is_deleted :{
      allowNull: true,
      type: DataTypes.INTEGER
    }
  }, {
    sequelize,
    tableName: 'tbl_vendor_stock',
    modelName: 'VendorStock',
  });
  return VendorStock;
};