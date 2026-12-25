import mongoose from 'mongoose';

// One document per person. Writing again adds to their submissions.
const contactSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    name: { type: String, default: '' },
    submissions: [
      {
        _id: false,
        message: { type: String, default: '' },
        submittedAt: { type: Date, required: true },
      },
    ],
    thankedAt: Date,
  },
  // db.js creates the index once connected.
  { timestamps: true, autoIndex: false },
);

export const Contact = mongoose.model('Contact', contactSchema);
