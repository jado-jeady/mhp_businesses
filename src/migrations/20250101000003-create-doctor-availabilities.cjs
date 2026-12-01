"use strict";
module.exports = {
  async up(q, S) {
    await q.createTable("doctor_availabilities", {
      id: { type: S.UUID, defaultValue: S.UUIDV4, primaryKey: true },
      doctor_id: {
        type: S.UUID,
        allowNull: false,
        references: { model: "doctors", key: "id" },
        onDelete: "CASCADE",
      },
      day_of_week: { type: S.INTEGER, allowNull: false },
      start_time: { type: S.TIME, allowNull: false },
      end_time: { type: S.TIME, allowNull: false },
      slot_duration_minutes: { type: S.INTEGER, defaultValue: 30 },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
  },
  async down(q) {
    await q.dropTable("doctor_availabilities");
  },
};
