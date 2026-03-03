import mongoose, { Schema, models, model } from 'mongoose';

const departmentSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    description: {
      type: String,
      default: null,
    },
    managerId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Employee',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

departmentSchema.index({ name: 1, companyId: 1 }, { unique: true });

const Department = models.Department ?? model('Department', departmentSchema);

export default Department;
