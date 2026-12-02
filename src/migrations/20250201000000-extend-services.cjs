"use strict";
module.exports = {
  async up(q, S) {
    await q.addColumn("services", "long_description", {
      type: S.TEXT,
      allowNull: true,
    });
    await q.addColumn("services", "banner_url", {
      type: S.STRING,
      allowNull: true,
    });
    await q.addColumn("services", "requires_registration", {
      type: S.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    });
    await q.addColumn("services", "registration_deadline", {
      type: S.DATEONLY,
      allowNull: true,
    });
    await q.addColumn("services", "start_date", {
      type: S.DATEONLY,
      allowNull: true,
    });
    await q.addColumn("services", "end_date", {
      type: S.DATEONLY,
      allowNull: true,
    });
    await q.addColumn("services", "cta_label", {
      type: S.STRING,
      defaultValue: "Book Appointment",
      allowNull: false,
    });
  },
  async down(q) {
    await q.removeColumn("services", "long_description");
    await q.removeColumn("services", "banner_url");
    await q.removeColumn("services", "requires_registration");
    await q.removeColumn("services", "registration_deadline");
    await q.removeColumn("services", "start_date");
    await q.removeColumn("services", "end_date");
    await q.removeColumn("services", "cta_label");
  },
};
