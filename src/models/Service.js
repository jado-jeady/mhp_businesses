import { Model, DataTypes } from "sequelize";

export default (sequelize) => {
  class Service extends Model {
    static associate(models) {
      Service.hasMany(models.Appointment, {
        foreignKey: "serviceId",
        as: "appointments",
      });
    }
  }

  Service.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      title: { type: DataTypes.STRING, allowNull: false },
      slug: { type: DataTypes.STRING, allowNull: false, unique: true },
      description: { type: DataTypes.TEXT, allowNull: false },
      icon: DataTypes.STRING,
      category: DataTypes.STRING,
      isPublished: { type: DataTypes.BOOLEAN, defaultValue: false },
      sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
    },
    { sequelize, modelName: "Service", tableName: "services" },
  );

  return Service;
};
