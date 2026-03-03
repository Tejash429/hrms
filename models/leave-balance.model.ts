import mongoose, { Schema, models, model } from 'mongoose';

const leaveBalanceSchema = new Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
      index: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    year: {
      type: Number,
      required: true,
    },
    casual: {
      total: { type: Number, default: 12 },
      used: { type: Number, default: 0 },
    },
    sick: {
      total: { type: Number, default: 10 },
      used: { type: Number, default: 0 },
    },
    earned: {
      total: { type: Number, default: 15 },
      used: { type: Number, default: 0 },
    },
    unpaid: {
      used: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

leaveBalanceSchema.index({ employeeId: 1, year: 1 }, { unique: true });

const LeaveBalance =
  models.LeaveBalance ?? model('LeaveBalance', leaveBalanceSchema);

export default LeaveBalance;
