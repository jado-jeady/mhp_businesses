import { Model, DataTypes } from "sequelize";

export default (sequelize) => {
  class Enquiry extends Model {
    static associate() {}
  }

  Enquiry.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, allowNull: false },
      phone: DataTypes.STRING,
      message: { type: DataTypes.TEXT, allowNull: false },
      status: {
        type: DataTypes.ENUM("new", "read", "replied"),
        defaultValue: "new",
      },
    },
    { sequelize, modelName: "Enquiry", tableName: "enquiries" },
  );

  return Enquiry;
};
