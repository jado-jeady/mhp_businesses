"use strict";
module.exports = {
  async up(q, S) {
    await q.createTable("doctors", {
      id: { type: S.UUID, defaultValue: S.UUIDV4, primaryKey: true },
      user_id: {
        type: S.UUID,
        allowNull: false,
        unique: true,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
      },
      hospital_id: {
        type: S.UUID,
        allowNull: true,
        references: { model: "institutions", key: "id" },
        onDelete: "SET NULL",
      },
      specialty: { type: S.STRING, allowNull: false },
      license_number: S.STRING,
      bio: S.TEXT,
      photo_url: S.STRING,
      consultation_fee: { type: S.DECIMAL(10, 2), defaultValue: 0 },
      is_available: { type: S.BOOLEAN, defaultValue: true },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
  },
  async down(q) {
    await q.dropTable("doctors");
  },
};
