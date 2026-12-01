"use strict";
module.exports = {
  async up(q, S) {
    await q.createTable("services", {
      id: { type: S.UUID, defaultValue: S.UUIDV4, primaryKey: true },
      title: { type: S.STRING, allowNull: false },
      slug: { type: S.STRING, allowNull: false, unique: true },
      description: { type: S.TEXT, allowNull: false },
      icon: S.STRING,
      category: S.STRING,
      is_published: { type: S.BOOLEAN, defaultValue: false },
      sort_order: { type: S.INTEGER, defaultValue: 0 },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
  },
  async down(q) {
    await q.dropTable("services");
  },
};
