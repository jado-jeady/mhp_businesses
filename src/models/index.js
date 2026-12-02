import { sequelize } from "../../config/db.js";
import defineUser from "./User.js";
import defineInstitution from "./Institution.js";
import defineDoctor from "./Doctor.js";
import defineDoctorAvailability from "./DoctorAvailability.js";
import defineService from "./Service.js";
import defineAppointment from "./Appointment.js";
import defineEnquiry from "./Enquiry.js";
import definePartnershipRequest from "./PartnershipRequest.js";
import defineServiceRegistration from "./ServiceRegistration.js";

const db = {};

db.User = defineUser(sequelize);
db.Institution = defineInstitution(sequelize);
db.Doctor = defineDoctor(sequelize);
db.DoctorAvailability = defineDoctorAvailability(sequelize);
db.Service = defineService(sequelize);
db.Appointment = defineAppointment(sequelize);
db.Enquiry = defineEnquiry(sequelize);
db.PartnershipRequest = definePartnershipRequest(sequelize);
db.ServiceRegistration = defineServiceRegistration(sequelize);

Object.values(db).forEach((model) => {
  if (typeof model.associate === "function") model.associate(db);
});

db.sequelize = sequelize;
export default db;
export { sequelize };
