'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('tbl_suppliers', {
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
      isMsme: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      vendorACHolderName:{
        type: DataTypes.STRING,
        allowNull:true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false
      },
      vendorTelephone:{
        type: DataTypes.STRING,
        allowNull:true
      },
      contactPerson1:{
        type: DataTypes.STRING,
        allowNull:true
      },
      bankAccType:{
        type: DataTypes.STRING,
        allowNull:true
      },
      bankClarification:{
        type: DataTypes.STRING,
        allowNull:true
      },
      CIN:{
        type:DataTypes.STRING,
        allowNull:true
      },
      vendorNameAsOnPAN:{
        type:DataTypes.STRING,
        allowNull:true
      },
      vendorNatureOfEnterprise:{
        type:DataTypes.STRING,
        allowNull:true
      },
      vendorRelationshipDefination:{
        type:DataTypes.STRING,
        allowNull:true
      },
      vendorResidentialValue:{
        type:DataTypes.STRING,
        allowNull:true
      },
      vendorActivities:{
        type:DataTypes.STRING,
        allowNull:true
      },
      vendorActingAs:{
        type:DataTypes.STRING,
        allowNull:true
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
      country: {
        type: DataTypes.STRING,
        allowNull: true
      },
      gst: {
        type: DataTypes.STRING,
        allowNull: true
      },
      contact: {
        type: DataTypes.STRING,
        allowNull: true
      },
      category: {
        type: DataTypes.STRING,
        allowNull: true
      },
      contactPerson1: {
        type: DataTypes.STRING,
        allowNull: true
      },
      designation1: {
        type: DataTypes.STRING,
        allowNull: true
      },
      receivableName: {
        type: DataTypes.STRING,
        allowNull: true
      },
      receivableEmail: {
        type: DataTypes.STRING,
        allowNull: true
      },
      receivableDesignation: {
        type: DataTypes.STRING,
        allowNull: true
      },
      panNo: {
        type: DataTypes.STRING,
        allowNull: true
      },
      bankName: {
        type: DataTypes.STRING,
        allowNull: true
      },
      bankAccNo: {
        type: DataTypes.STRING,
        allowNull: true
      },
      ifscCode: {
        type: DataTypes.STRING,
        allowNull: true
      },
      branch: {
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
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('tbl_suppliers');
  }
};