"use strict";
module.exports = {
  async up(q, S) {
    await q.createTable("users", {
      id: { type: S.UUID, defaultValue: S.UUIDV4, primaryKey: true },
      full_name: { type: S.STRING, allowNull: false },
      email: { type: S.STRING, allowNull: false, unique: true },
      phone: { type: S.STRING, allowNull: false, unique: true },
      password_hash: { type: S.STRING, allowNull: false },
      role: {
        type: S.ENUM("patient", "employee", "doctor", "super_admin"),
        allowNull: false,
        defaultValue: "patient",
      },
      institution_id: {
        type: S.UUID,
        allowNull: true,
        references: { model: "institutions", key: "id" },
        onDelete: "SET NULL",
      },
      is_verified: { type: S.BOOLEAN, defaultValue: false },
      status: { type: S.ENUM("active", "suspended"), defaultValue: "active" },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
  },
  async down(q) {
    await q.dropTable("users");
    await q.sequelize.query('DROP TYPE IF EXISTS "enum_users_role";');
  },
};
