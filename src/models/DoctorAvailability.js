import { Model, DataTypes } from "sequelize";

export default (sequelize) => {
  class DoctorAvailability extends Model {
    static associate(models) {
      DoctorAvailability.belongsTo(models.Doctor, {
        foreignKey: "doctorId",
        as: "doctor",
      });
    }
  }

  DoctorAvailability.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      doctorId: { type: DataTypes.UUID, allowNull: false },
      dayOfWeek: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 0, max: 6 },
      },
      startTime: { type: DataTypes.TIME, allowNull: false },
      endTime: { type: DataTypes.TIME, allowNull: false },
      slotDurationMinutes: { type: DataTypes.INTEGER, defaultValue: 30 },
    },
    {
      sequelize,
      modelName: "DoctorAvailability",
      tableName: "doctor_availabilities",
    },
  );

  return DoctorAvailability;
};
