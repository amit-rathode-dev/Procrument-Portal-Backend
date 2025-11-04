'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('tbl_purchase_orders', {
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
      poNo: {
        type: Sequelize.STRING,
        allowNull: false
      },
      poValue: {
        type: Sequelize.STRING,
        allowNull: false
      },
      poDate: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      poDeliveryDate: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      poDescription: {
        type: Sequelize.STRING,
        allowNull: true
      },
      poDeliveryLocation: {
        type: Sequelize.STRING,
        allowNull: true
      },
      supplierId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      status: {
        type: Sequelize.STRING,
        allowNull: true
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
    await queryInterface.dropTable('tbl_purchase_orders');
  }
};