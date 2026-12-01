"use strict";
module.exports = {
  async up(q, S) {
    await q.createTable("institutions", {
      id: { type: S.UUID, defaultValue: S.UUIDV4, primaryKey: true },
      name: { type: S.STRING, allowNull: false },
      type: {
        type: S.ENUM(
          "hospital",
          "clinic",
          "dental",
          "mental_health",
          "nursing_home",
          "public_institution",
          "ngo",
        ),
        allowNull: false,
      },
      address: S.STRING,
      district: S.STRING,
      contact_email: S.STRING,
      contact_phone: S.STRING,
      logo_url: S.STRING,
      description: S.TEXT,
      status: {
        type: S.ENUM("pending", "active", "suspended"),
        defaultValue: "active",
      },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
  },
  async down(q) {
    await q.dropTable("institutions");
    await q.sequelize.query('DROP TYPE IF EXISTS "enum_institutions_type";');
    await q.sequelize.query('DROP TYPE IF EXISTS "enum_institutions_status";');
  },
};
