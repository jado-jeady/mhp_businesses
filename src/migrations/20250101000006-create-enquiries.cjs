"use strict";
module.exports = {
  async up(q, S) {
    await q.createTable("enquiries", {
      id: { type: S.UUID, defaultValue: S.UUIDV4, primaryKey: true },
      name: { type: S.STRING, allowNull: false },
      email: { type: S.STRING, allowNull: false },
      phone: S.STRING,
      message: { type: S.TEXT, allowNull: false },
      status: { type: S.ENUM("new", "read", "replied"), defaultValue: "new" },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
  },
  async down(q) {
    await q.dropTable("enquiries");
    await q.sequelize.query('DROP TYPE IF EXISTS "enum_enquiries_status";');
  },
};
