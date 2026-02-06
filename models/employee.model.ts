import mongoose, { Schema, models, model } from 'mongoose';

const employeeSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    employeeCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      unique: true,
      sparce: true,
    },
    gender: {
      type: String,
      enum: ['MALE', 'FEMALE', 'OTHER'],
    },
    dob: {
      type: Date,
    },
    address: {
      type: String,
    },
    profilePhoto: {
      type: String,
      default: null,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
    },

    designationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Designation',
      default: null,
    },

    joiningDate: {
      type: Date,
      default: Date.now,
    },

    employmentType: {
      type: String,
      enum: ['FULL_TIME', 'PART_TIME', 'INTERN', 'CONTRACT'],
      default: 'FULL_TIME',
    },

    status: {
      type: String,
      enum: ['ACTIVE', 'RESIGNED', 'TERMINATED'],
      default: 'ACTIVE',
    },
  },
  {
    timestamps: true,
  }
);

const Employee = models.Employee ?? model('Employee', employeeSchema);

export default Employee;
