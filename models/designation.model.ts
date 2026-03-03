import mongoose, { Schema, models, model } from 'mongoose';

const designationSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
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
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

designationSchema.index({ name: 1, companyId: 1 }, { unique: true });

const Designation = models.Designation ?? model('Designation', designationSchema);

export default Designation;
