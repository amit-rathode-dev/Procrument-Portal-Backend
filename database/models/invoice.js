'use strict';
const {
  Model
} = require('sequelize');
const { v4: uuidv4 } = require('uuid');
module.exports = (sequelize, DataTypes) => {
  class Invoice extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Invoice.belongsTo(models.PurchaseOrder, { foreignKey: "poId" })
    }
  }
  Invoice.init({
    uuid: {
      type: DataTypes.UUID,
      defaultValue: uuidv4().slice(0, 10),
      allowNull: false
    },
    poId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    invoiceNo: {
      type: DataTypes.STRING,
      allowNull: false
    },
    invoiceValue: {
      type: DataTypes.STRING,
      allowNull: false
    },
    invoiceDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    igstValue: {
      type: DataTypes.STRING,
      allowNull: true
    },
  

    cgstValue: {
      type: DataTypes.STRING,
      allowNull: true
    },
    sgstValue: {
      type: DataTypes.STRING,
      allowNull: true
    },
    gstValue: {
      type: DataTypes.STRING,
      allowNull: false
    },
    totalInvoiceValue: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.STRING,
      allowNull: true
    },
    serviceFrom: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    serviceTo: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    comment: {
      type: DataTypes.STRING,
      allowNull: true
    },
    paymentDueDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    irnNumber: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    invoiceUploadedExpensing: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'OPEN'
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
    tableName: 'tbl_invoices',
    modelName: 'Invoice',
  });
  return Invoice;
};