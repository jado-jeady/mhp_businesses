import { Model, DataTypes } from "sequelize";

export default (sequelize) => {
  class PartnershipRequest extends Model {
    static associate() {}
  }

  PartnershipRequest.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      hospitalName: { type: DataTypes.STRING, allowNull: false },
      contactPerson: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, allowNull: false },
      phone: { type: DataTypes.STRING, allowNull: false },
      message: DataTypes.TEXT,
      status: {
        type: DataTypes.ENUM("pending", "approved", "rejected"),
        defaultValue: "pending",
      },
    },
    {
      sequelize,
      modelName: "PartnershipRequest",
      tableName: "partnership_requests",
    },
  );

  return PartnershipRequest;
};
