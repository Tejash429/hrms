import mongoose, { Schema, models, model } from 'mongoose';

const departmentSchema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  description: {
    type: String,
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
});

const Department = models.Department ?? model('Department', departmentSchema);

export default Department;
