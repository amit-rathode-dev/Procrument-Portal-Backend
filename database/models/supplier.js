'use strict';
const {
  Model
} = require('sequelize');
const { v4: uuidv4 } = require('uuid');
module.exports = (sequelize, DataTypes) => {
  class Supplier extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Supplier.hasMany(models.PurchaseOrder, { foreignKey: "supplierId" });
      Supplier.hasMany(models.Document, { foreignKey: "supplierId" });
    }
  }
  Supplier.init({
    uuid: {
      type: DataTypes.UUID,
      defaultValue: uuidv4(),
      allowNull: false
    },
    name: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    vendoradd: {
      type: DataTypes.STRING,
      allowNull: true
    },
    vendorcity: {
      type: DataTypes.STRING,
      allowNull: true
    },
    vendorstate: {
      type: DataTypes.STRING,
      allowNull: true
    },
    pincode: {
      type: DataTypes.STRING,
      allowNull: true
    },
    country: {
      type: DataTypes.STRING,
      allowNull: true
    },
    website: {
      type: DataTypes.STRING,
      allowNull: true
    },
    officeno: {
      type: DataTypes.STRING,
      allowNull: true
    },
    faxno: {
      type: DataTypes.STRING,
      allowNull: true
    },
    panno: {
      type: DataTypes.STRING,
      allowNull: true
    },
    desgination: {
      type: DataTypes.STRING,
      allowNull: true
    },
    contacttitle: {
      type: DataTypes.STRING,
      allowNull: true
    },
    contactname: {
      type: DataTypes.STRING,
      allowNull: true
    },
    contacttelno: {
      type: DataTypes.STRING,
      allowNull: true
    },
    desgination: {
      type: DataTypes.STRING,
      allowNull: true
    },
    mobileno: {
      type: DataTypes.STRING,
      allowNull: true
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false
    },
    ownername: {
      type: DataTypes.STRING,
      allowNull: true
    },
    owneremail: {
      type: DataTypes.STRING,
      allowNull: true
    },
    ownermobileno: {
      type: DataTypes.STRING,
      allowNull: true
    },
    bankname: {
      type: DataTypes.STRING,
      allowNull: true
    },
    bankbranch: {
      type: DataTypes.STRING,
      allowNull: true
    },
    bankifs: {
      type: DataTypes.STRING,
      allowNull: true
    },
    bankmicrno: {
      type: DataTypes.STRING,
      allowNull: true
    },
    accholder: {
      type: DataTypes.STRING,
      allowNull: true
    },
    accno: {
      type: DataTypes.STRING,
      allowNull: true
    },
    acctype: {
      type: DataTypes.STRING,
      allowNull: true
    },
    bankaddress: {
      type: DataTypes.STRING,
      allowNull: true
    },
    bankcity: {
      type: DataTypes.STRING,
      allowNull: true
    },
    bankpincode: {
      type: DataTypes.STRING,
      allowNull: true
    },
    bankstate: {
      type: DataTypes.STRING,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: true
    },
    comment: {
      type: DataTypes.STRING,
      allowNull: true
    },
    addedby: {
      type: DataTypes.STRING,
      allowNull: true
    },
    aboutus: {
      type: DataTypes.STRING,
      allowNull: true
    },
    businessyear: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ismsme: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    address: {
      type: DataTypes.STRING,
       allowNull: true
    },
    city: {
      type: DataTypes.STRING,
       allowNull: true
    },
    state: {
      type: DataTypes.STRING,
       allowNull: true
    },

    is_deleted: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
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
    tableName: 'tbl_suppliers',
    modelName: 'Supplier',
  });
  return Supplier;
};