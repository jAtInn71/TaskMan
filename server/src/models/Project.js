const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a project name'],
      trim: true,
      maxlength: [100, 'Project name cannot be more than 100 characters'],
    },
    key: {
      type: String,
      required: [true, 'Please provide a project key'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z]{2,10}$/, 'Project key must be 2-10 uppercase letters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot be more than 500 characters'],
    },
    members: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        role: {
          type: String,
          enum: ['developer', 'manager', 'admin'],
          default: 'developer',
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    archived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
projectSchema.index({ key: 1 });
projectSchema.index({ 'members.userId': 1 });
projectSchema.index({ createdBy: 1 });

// Method to check if user is a member
projectSchema.methods.isMember = function (userId) {
  return this.members.some(
    (member) => member.userId.toString() === userId.toString()
  );
};

// Method to get member role
projectSchema.methods.getMemberRole = function (userId) {
  const member = this.members.find(
    (m) => m.userId.toString() === userId.toString()
  );
  return member ? member.role : null;
};

module.exports = mongoose.model('Project', projectSchema);
