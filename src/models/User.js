import { Model, DataTypes } from "sequelize";

export default (sequelize) => {
  class User extends Model {
    static associate(models) {
      User.hasMany(models.Appointment, {
        foreignKey: "patientId",
        as: "appointments",
      });
      User.hasOne(models.Doctor, { foreignKey: "userId", as: "doctorProfile" });
      User.belongsTo(models.Institution, {
        foreignKey: "institutionId",
        as: "institution",
      });
    }
  }

  User.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      fullName: { type: DataTypes.STRING, allowNull: false },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      phone: { type: DataTypes.STRING, allowNull: false, unique: true },
      passwordHash: { type: DataTypes.STRING, allowNull: false },
      role: {
        type: DataTypes.ENUM("patient", "employee", "doctor", "super_admin"),
        allowNull: false,
        defaultValue: "patient",
      },
      institutionId: { type: DataTypes.UUID, allowNull: true },
      isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
      status: {
        type: DataTypes.ENUM("active", "suspended"),
        defaultValue: "active",
      },
    },
    { sequelize, modelName: "User", tableName: "users" },
  );

  return User;
};
