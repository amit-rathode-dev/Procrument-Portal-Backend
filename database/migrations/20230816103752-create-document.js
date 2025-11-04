'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('tbl_documents', {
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
      invoiceId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      supplierId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      documentType: {
        type: Sequelize.STRING,
        allowNull: false
      },
      documentName: {
        type: Sequelize.STRING,
        allowNull: false
      },
      documentPath: {
        type: Sequelize.STRING,
        allowNull: false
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
    await queryInterface.dropTable('tbl_documents');
  }
};