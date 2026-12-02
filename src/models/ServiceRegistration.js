import { Model, DataTypes } from "sequelize";

export default (sequelize) => {
  class ServiceRegistration extends Model {
    static associate(models) {
      ServiceRegistration.belongsTo(models.Service, {
        foreignKey: "serviceId",
        as: "service",
      });
    }
  }

  ServiceRegistration.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      serviceId: { type: DataTypes.UUID, allowNull: false },
      fullName: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, allowNull: false },
      phone: { type: DataTypes.STRING, allowNull: false },
      age: DataTypes.INTEGER,
      location: DataTypes.STRING,
      notes: DataTypes.TEXT,
      status: {
        type: DataTypes.ENUM("pending", "confirmed", "attended", "cancelled"),
        defaultValue: "pending",
      },
    },
    {
      sequelize,
      modelName: "ServiceRegistration",
      tableName: "service_registrations",
    },
  );

  return ServiceRegistration;
};
