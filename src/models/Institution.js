import { Model, DataTypes } from "sequelize";

export default (sequelize) => {
  class Institution extends Model {
    static associate(models) {
      Institution.hasMany(models.Doctor, {
        foreignKey: "hospitalId",
        as: "doctors",
      });
      Institution.hasMany(models.Appointment, {
        foreignKey: "hospitalId",
        as: "appointments",
      });
      Institution.hasMany(models.User, {
        foreignKey: "institutionId",
        as: "employees",
      });
    }
  }

  Institution.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: { type: DataTypes.STRING, allowNull: false },
      type: {
        type: DataTypes.ENUM(
          "hospital",
          "clinic",
          "dental",
          "mental_health",
          "nursing_home",
          "public_institution",
          "ngo",
        ),
        allowNull: false,
      },
      address: DataTypes.STRING,
      district: DataTypes.STRING,
      contactEmail: DataTypes.STRING,
      contactPhone: DataTypes.STRING,
      logoUrl: DataTypes.STRING,
      description: DataTypes.TEXT,
      status: {
        type: DataTypes.ENUM("pending", "active", "suspended"),
        defaultValue: "active",
      },
    },
    { sequelize, modelName: "Institution", tableName: "institutions" },
  );

  return Institution;
};
