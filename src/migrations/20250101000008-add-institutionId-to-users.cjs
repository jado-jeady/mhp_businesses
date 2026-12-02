"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDefinition = await queryInterface.describeTable("users");

    if (!tableDefinition.institution_id) {
      await queryInterface.addColumn("users", "institution_id", {
        type: Sequelize.INTEGER, // Adjust type/references to match your original file
        allowNull: true,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const tableDefinition = await queryInterface.describeTable("users");

    if (tableDefinition.institution_id) {
      await queryInterface.removeColumn("users", "institution_id");
    }
  },
};
