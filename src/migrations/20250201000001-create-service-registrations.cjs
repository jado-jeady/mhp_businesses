"use strict";
module.exports = {
  async up(q, S) {
    await q.createTable("service_registrations", {
      id: { type: S.UUID, defaultValue: S.UUIDV4, primaryKey: true },
      service_id: {
        type: S.UUID,
        allowNull: false,
        references: { model: "services", key: "id" },
        onDelete: "CASCADE",
      },
      full_name: { type: S.STRING, allowNull: false },
      email: { type: S.STRING, allowNull: false },
      phone: { type: S.STRING, allowNull: false },
      age: S.INTEGER,
      location: S.STRING,
      notes: S.TEXT,
      status: {
        type: S.ENUM("pending", "confirmed", "attended", "cancelled"),
        defaultValue: "pending",
      },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
    await q.addIndex("service_registrations", ["service_id"]);
  },
  async down(q) {
    await q.dropTable("service_registrations");
    await q.sequelize.query(
      'DROP TYPE IF EXISTS "enum_service_registrations_status";',
    );
  },
};
