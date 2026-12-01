"use strict";
module.exports = {
  async up(q, S) {
    await q.createTable("appointments", {
      id: { type: S.UUID, defaultValue: S.UUIDV4, primaryKey: true },
      reference: { type: S.STRING, allowNull: false, unique: true },
      patient_id: {
        type: S.UUID,
        allowNull: true,
        references: { model: "users", key: "id" },
        onDelete: "SET NULL",
      },
      guest_name: S.STRING,
      guest_phone: S.STRING,
      guest_email: S.STRING,
      doctor_id: {
        type: S.UUID,
        allowNull: false,
        references: { model: "doctors", key: "id" },
        onDelete: "CASCADE",
      },
      hospital_id: {
        type: S.UUID,
        allowNull: true,
        references: { model: "institutions", key: "id" },
        onDelete: "SET NULL",
      },
      service_id: {
        type: S.UUID,
        allowNull: true,
        references: { model: "services", key: "id" },
        onDelete: "SET NULL",
      },
      appointment_date: { type: S.DATEONLY, allowNull: false },
      start_time: { type: S.TIME, allowNull: false },
      end_time: { type: S.TIME, allowNull: false },
      status: {
        type: S.ENUM(
          "pending",
          "confirmed",
          "completed",
          "cancelled",
          "no_show",
        ),
        defaultValue: "pending",
      },
      notes: S.TEXT,
      created_by: {
        type: S.ENUM("guest", "patient", "employee", "admin", "doctor"),
        defaultValue: "guest",
      },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
    await q.addIndex("appointments", [
      "doctor_id",
      "appointment_date",
      "start_time",
    ]);
  },
  async down(q) {
    await q.dropTable("appointments");
    await q.sequelize.query('DROP TYPE IF EXISTS "enum_appointments_status";');
    await q.sequelize.query(
      'DROP TYPE IF EXISTS "enum_appointments_created_by";',
    );
  },
};
