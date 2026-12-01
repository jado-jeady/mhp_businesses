import { Model, DataTypes } from "sequelize";

export default (sequelize) => {
  class Appointment extends Model {
    static associate(models) {
      Appointment.belongsTo(models.User, {
        foreignKey: "patientId",
        as: "patient",
      });
      Appointment.belongsTo(models.Doctor, {
        foreignKey: "doctorId",
        as: "doctor",
      });
      Appointment.belongsTo(models.Institution, {
        foreignKey: "hospitalId",
        as: "hospital",
      });
      Appointment.belongsTo(models.Service, {
        foreignKey: "serviceId",
        as: "service",
      });
    }
  }

  Appointment.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      reference: { type: DataTypes.STRING, allowNull: false, unique: true },
      patientId: { type: DataTypes.UUID, allowNull: true },
      guestName: DataTypes.STRING,
      guestPhone: DataTypes.STRING,
      guestEmail: DataTypes.STRING,
      doctorId: { type: DataTypes.UUID, allowNull: false },
      hospitalId: { type: DataTypes.UUID, allowNull: true },
      serviceId: { type: DataTypes.UUID, allowNull: true },
      appointmentDate: { type: DataTypes.DATEONLY, allowNull: false },
      startTime: { type: DataTypes.TIME, allowNull: false },
      endTime: { type: DataTypes.TIME, allowNull: false },
      status: {
        type: DataTypes.ENUM(
          "pending",
          "confirmed",
          "completed",
          "cancelled",
          "no_show",
        ),
        defaultValue: "pending",
      },
      notes: DataTypes.TEXT,
      createdBy: {
        type: DataTypes.ENUM("guest", "patient", "employee", "admin", "doctor"),
        defaultValue: "guest",
      },
    },
    { sequelize, modelName: "Appointment", tableName: "appointments" },
  );

  return Appointment;
};
