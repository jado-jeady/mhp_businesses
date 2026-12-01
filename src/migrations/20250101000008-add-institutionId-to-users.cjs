"use strict";
module.exports = {
  async up(q, S) {
    await q.addColumn("users", "institution_id", {
      type: S.UUID,
      allowNull: true,
      references: { model: "institutions", key: "id" },
      onDelete: "SET NULL",
    });
  },
  async down(q) {
    await q.removeColumn("users", "institution_id");
  },
};
