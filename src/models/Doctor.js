import { Model, DataTypes } from "sequelize";

export default (sequelize) => {
  class Doctor extends Model {
    static associate(models) {
      Doctor.belongsTo(models.User, { foreignKey: "userId", as: "user" });
      Doctor.belongsTo(models.Institution, {
        foreignKey: "hospitalId",
        as: "hospital",
      });
      Doctor.hasMany(models.DoctorAvailability, {
        foreignKey: "doctorId",
        as: "availabilities",
      });
      Doctor.hasMany(models.Appointment, {
        foreignKey: "doctorId",
        as: "appointments",
      });
    }
  }

  Doctor.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      userId: { type: DataTypes.UUID, allowNull: false, unique: true },
      hospitalId: { type: DataTypes.UUID, allowNull: true },
      specialty: { type: DataTypes.STRING, allowNull: false },
      licenseNumber: DataTypes.STRING,
      bio: DataTypes.TEXT,
      photoUrl: DataTypes.STRING,
      consultationFee: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
      isAvailable: { type: DataTypes.BOOLEAN, defaultValue: true },
    },
    { sequelize, modelName: "Doctor", tableName: "doctors" },
  );

  return Doctor;
};
