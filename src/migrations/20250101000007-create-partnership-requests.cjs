"use strict";
module.exports = {
  async up(q, S) {
    await q.createTable("partnership_requests", {
      id: { type: S.UUID, defaultValue: S.UUIDV4, primaryKey: true },
      hospital_name: { type: S.STRING, allowNull: false },
      contact_person: { type: S.STRING, allowNull: false },
      email: { type: S.STRING, allowNull: false },
      phone: { type: S.STRING, allowNull: false },
      message: S.TEXT,
      status: {
        type: S.ENUM("pending", "approved", "rejected"),
        defaultValue: "pending",
      },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
  },
  async down(q) {
    await q.dropTable("partnership_requests");
    await q.sequelize.query(
      'DROP TYPE IF EXISTS "enum_partnership_requests_status";',
    );
  },
};
