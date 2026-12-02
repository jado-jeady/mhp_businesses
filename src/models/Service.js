import { Model, DataTypes } from "sequelize";

export default (sequelize) => {
  class Service extends Model {
    static associate(models) {
      Service.hasMany(models.Appointment, {
        foreignKey: "serviceId",
        as: "appointments",
      });
      Service.hasMany(models.ServiceRegistration, {
        foreignKey: "serviceId",
        as: "registrations",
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
      longDescription: { type: DataTypes.TEXT, allowNull: true },
      icon: DataTypes.STRING,
      bannerUrl: DataTypes.STRING,
      category: DataTypes.STRING,
      isPublished: { type: DataTypes.BOOLEAN, defaultValue: false },
      sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
      requiresRegistration: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      registrationDeadline: { type: DataTypes.DATEONLY, allowNull: true },
      startDate: { type: DataTypes.DATEONLY, allowNull: true },
      endDate: { type: DataTypes.DATEONLY, allowNull: true },
      ctaLabel: {
        type: DataTypes.STRING,
        defaultValue: "Book Appointment",
        allowNull: false,
      },
    },
    { sequelize, modelName: "Service", tableName: "services" },
  );

  return Service;
};
