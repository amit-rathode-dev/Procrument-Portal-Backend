'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('tbl_invoices', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      uuid: {
        type: Sequelize.UUID,
        allowNull: false
      },
      poId: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      invoiceNo: {
        type: Sequelize.STRING,
        allowNull: false
      },
      invoiceDate: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      invoiceValue: {
        type: Sequelize.STRING,
        allowNull: false
      },
      igstValue: {
        type: Sequelize.STRING,
        allowNull: true
      },
      cgstValue: {
        type: Sequelize.STRING,
        allowNull: true
      },
      sgstValue: {
        type: Sequelize.STRING,
        allowNull: true
      },
      gstValue: {
        type: Sequelize.STRING,
        allowNull: false
      },
      totalInvoiceValue: {
        type: Sequelize.STRING,
        allowNull: false
      },
      description: {
        type: Sequelize.STRING,
        allowNull: true
      },
      serviceFrom: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      serviceTo: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      comment: {
        type: Sequelize.STRING,
        allowNull: true
      },
      paymentDueDate: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'UNPAID'
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATEONLY
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATEONLY
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('tbl_invoices');
  }
};