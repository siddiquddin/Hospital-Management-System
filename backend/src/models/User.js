import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['PATIENT', 'DOCTOR', 'NURSE', 'ADMIN'],
      required: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    mobile: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
      unique: true,
    },
    uhid: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
    },
    staffId: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
    },
    department: {
      type: String,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export function toSafeUser(user) {
  return {
    id: user._id.toString(),
    role: user.role,
    fullName: user.fullName,
    mobile: user.mobile || '',
    email: user.email || '',
    uhid: user.uhid || '',
    staffId: user.staffId || '',
    department: user.department || '',
  };
}

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;
