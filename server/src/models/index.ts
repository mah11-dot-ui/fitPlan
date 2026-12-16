import mongoose, { Schema, model, type InferSchemaType } from "mongoose";

const objectId = Schema.Types.ObjectId;
const timestamps = { timestamps: true, versionKey: false } as const;
const requiredText = (max = 160) => ({ type: String, required: true, trim: true, maxlength: max });
const userRef = { type: objectId, ref: "User", required: true };

const userSchema = new Schema({
  authUserId: { type: String, required: true, trim: true, unique: true },
  email: { ...requiredText(254), lowercase: true, unique: true },
  displayName: requiredText(100),
  role: { type: String, enum: ["member", "trainer", "admin"], default: "member", required: true },
  avatarUrl: { type: String, trim: true, maxlength: 2048 },
  dateOfBirth: { type: Date },
  sex: { type: String, enum: ["female", "male", "other", "prefer_not_to_say"] },
  heightCm: { type: Number, min: 50, max: 280 },
  units: { type: String, enum: ["metric", "imperial"], default: "metric" },
  preferences: { type: Schema.Types.Mixed, default: {} },
  deletedAt: { type: Date, default: null },
}, { ...timestamps, collection: "users", strict: "throw" });
userSchema.index({ role: 1, createdAt: -1 });
userSchema.index({ displayName: "text", email: "text" });

const exerciseSchema = new Schema({
  name: requiredText(120), slug: { ...requiredText(140), lowercase: true, unique: true },
  description: { type: String, trim: true, maxlength: 4000, default: "" },
  muscleGroups: { type: [{ type: String, trim: true, maxlength: 50 }], required: true, validate: (v: string[]) => v.length > 0 },
  equipment: { type: [{ type: String, trim: true, maxlength: 60 }], default: [] },
  difficulty: { type: String, enum: ["beginner", "intermediate", "advanced"], required: true },
  category: { type: String, enum: ["strength", "cardio", "mobility", "balance", "rehabilitation"], required: true },
  instructions: { type: [{ type: String, trim: true, maxlength: 500 }], default: [] },
  mediaUrl: { type: String, trim: true, maxlength: 2048 },
  isPublished: { type: Boolean, default: false, required: true },
  createdBy: { type: objectId, ref: "User" },
}, timestamps);
exerciseSchema.index({ category: 1, difficulty: 1, isPublished: 1 });
exerciseSchema.index({ name: "text", description: "text", muscleGroups: "text" });

const workoutExerciseSchema = new Schema({
  exercise: { type: objectId, ref: "Exercise", required: true },
  order: { type: Number, min: 0, required: true },
  sets: { type: Number, min: 1, max: 30 }, reps: { type: String, trim: true, maxlength: 30 },
  restSeconds: { type: Number, min: 0, max: 3600 }, durationSeconds: { type: Number, min: 1, max: 86400 },
  notes: { type: String, trim: true, maxlength: 500 },
}, { _id: false });
const workoutSchema = new Schema({
  title: requiredText(140), slug: { ...requiredText(160), lowercase: true, unique: true },
  description: { type: String, trim: true, maxlength: 4000, default: "" },
  owner: { type: objectId, ref: "User", default: null },
  trainer: { type: objectId, ref: "Trainer", default: null },
  level: { type: String, enum: ["beginner", "intermediate", "advanced"], required: true },
  goal: { type: String, enum: ["strength", "hypertrophy", "endurance", "mobility", "general_fitness"], required: true },
  durationWeeks: { type: Number, min: 1, max: 52, required: true },
  exercises: { type: [workoutExerciseSchema], default: [] },
  isPublished: { type: Boolean, default: false },
  createdBy: { type: objectId, ref: "User", required: true },
}, timestamps);
workoutSchema.index({ isPublished: 1, level: 1, goal: 1, createdAt: -1 });
workoutSchema.index({ title: "text", description: "text" });

const workoutLogSchema = new Schema({
  user: userRef, workout: { type: objectId, ref: "Workout" },
  titleSnapshot: requiredText(140), startedAt: { type: Date, required: true }, completedAt: { type: Date },
  durationSeconds: { type: Number, min: 0, max: 86400 }, caloriesBurned: { type: Number, min: 0, max: 20000 },
  exercises: { type: [{ exercise: { type: objectId, ref: "Exercise" }, nameSnapshot: requiredText(120), setsCompleted: { type: Number, min: 0 }, repsCompleted: String, loadKg: { type: Number, min: 0, max: 2000 } }], default: [] },
  notes: { type: String, trim: true, maxlength: 2000 },
}, timestamps);
workoutLogSchema.index({ user: 1, startedAt: -1 });

const foodSchema = new Schema({
  name: requiredText(140), normalizedName: { ...requiredText(160), lowercase: true },
  brand: { type: String, trim: true, maxlength: 120 },
  serving: { amount: { type: Number, min: 0.01, required: true }, unit: requiredText(30) },
  calories: { type: Number, min: 0, max: 10000, required: true },
  macros: { proteinG: { type: Number, min: 0, required: true }, carbohydratesG: { type: Number, min: 0, required: true }, fatG: { type: Number, min: 0, required: true }, fiberG: { type: Number, min: 0, default: 0 }, sugarG: { type: Number, min: 0, default: 0 } },
  source: { type: String, enum: ["platform", "external", "user_submitted"], default: "platform" },
  isVerified: { type: Boolean, default: false }, createdBy: { type: objectId, ref: "User" },
}, timestamps);
foodSchema.index({ normalizedName: 1, brand: 1 });
foodSchema.index({ name: "text", brand: "text" });

const mealItemSchema = new Schema({ food: { type: objectId, ref: "Food", required: true }, servings: { type: Number, min: 0.01, max: 100, required: true }, meal: { type: String, enum: ["breakfast", "lunch", "dinner", "snack"], required: true }, scheduledAt: Date }, { _id: false });
const mealPlanSchema = new Schema({
  user: userRef, name: requiredText(120), startDate: { type: Date, required: true }, endDate: { type: Date, required: true },
  items: { type: [mealItemSchema], default: [] }, notes: { type: String, trim: true, maxlength: 2000 },
  createdBy: { type: objectId, ref: "User" },
}, timestamps);
mealPlanSchema.index({ user: 1, startDate: -1 });
mealPlanSchema.pre("validate", function () { if (this.endDate < this.startDate) this.invalidate("endDate", "endDate must be on or after startDate"); });

const progressSchema = new Schema({
  user: userRef, recordedAt: { type: Date, required: true, default: Date.now },
  weightKg: { type: Number, min: 20, max: 500 }, bodyFatPercent: { type: Number, min: 1, max: 75 },
  waistCm: { type: Number, min: 20, max: 300 }, restingHeartRate: { type: Number, min: 20, max: 250 },
  note: { type: String, trim: true, maxlength: 1000 }, photoAssetId: { type: String, trim: true, maxlength: 200 },
}, timestamps);
progressSchema.index({ user: 1, recordedAt: -1 });

const goalSchema = new Schema({
  user: userRef, title: requiredText(120), category: { type: String, enum: ["weight", "workouts", "nutrition", "strength", "habit", "custom"], required: true },
  targetValue: { type: Number, min: 0, required: true }, currentValue: { type: Number, min: 0, default: 0 }, unit: requiredText(30),
  startsAt: { type: Date, required: true }, dueAt: { type: Date, required: true },
  status: { type: String, enum: ["active", "completed", "paused", "archived"], default: "active" },
}, timestamps);
goalSchema.index({ user: 1, status: 1, dueAt: 1 });

const trainerSchema = new Schema({
  user: { type: objectId, ref: "User", unique: true, required: true }, headline: { type: String, trim: true, maxlength: 160 },
  bio: { type: String, trim: true, maxlength: 3000 }, specialties: { type: [{ type: String, trim: true, maxlength: 60 }], default: [] },
  certifications: { type: [{ type: String, trim: true, maxlength: 160 }], default: [] }, yearsExperience: { type: Number, min: 0, max: 80, default: 0 },
  isPublished: { type: Boolean, default: false }, ratingAverage: { type: Number, min: 0, max: 5, default: 0 }, reviewCount: { type: Number, min: 0, default: 0 },
}, timestamps);
trainerSchema.index({ isPublished: 1, ratingAverage: -1 });

const reviewSchema = new Schema({
  trainer: { type: objectId, ref: "Trainer", required: true }, reviewer: userRef,
  rating: { type: Number, min: 1, max: 5, validate: Number.isInteger, required: true },
  body: { type: String, trim: true, maxlength: 2000, default: "" }, status: { type: String, enum: ["pending", "published", "hidden"], default: "pending" },
}, timestamps);
reviewSchema.index({ trainer: 1, status: 1, createdAt: -1 });
reviewSchema.index({ trainer: 1, reviewer: 1 }, { unique: true });

const membershipSchema = new Schema({
  user: userRef, planCode: { ...requiredText(60), lowercase: true }, planNameSnapshot: requiredText(100),
  status: { type: String, enum: ["trialing", "active", "past_due", "canceled", "expired"], required: true },
  startsAt: { type: Date, required: true }, currentPeriodEndsAt: { type: Date, required: true }, canceledAt: Date,
  provider: { type: String, enum: ["manual", "stripe", "other"], default: "manual" }, providerSubscriptionId: { type: String, trim: true, maxlength: 200 },
}, timestamps);
membershipSchema.index({ user: 1, status: 1 });
membershipSchema.index({ provider: 1, providerSubscriptionId: 1 }, { unique: true, partialFilterExpression: { providerSubscriptionId: { $type: "string" } } });

const paymentSchema = new Schema({
  user: userRef, membership: { type: objectId, ref: "Membership" }, provider: { type: String, enum: ["stripe", "other", "manual"], required: true },
  providerPaymentId: { type: String, trim: true, maxlength: 200 }, amountMinor: { type: Number, min: 0, required: true }, currency: { ...requiredText(3), uppercase: true, minlength: 3, maxlength: 3 },
  status: { type: String, enum: ["pending", "succeeded", "failed", "refunded", "canceled"], required: true }, paidAt: Date, description: { type: String, trim: true, maxlength: 300 },
}, timestamps);
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ provider: 1, providerPaymentId: 1 }, { unique: true, partialFilterExpression: { providerPaymentId: { $type: "string" } } });

const notificationSchema = new Schema({
  user: userRef, type: { type: String, enum: ["workout", "goal", "membership", "payment", "system"], required: true },
  title: requiredText(160), body: { type: String, trim: true, maxlength: 1000, required: true },
  readAt: Date, actionUrl: { type: String, trim: true, maxlength: 500 }, expiresAt: Date,
}, timestamps);
notificationSchema.index({ user: 1, readAt: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, partialFilterExpression: { expiresAt: { $type: "date" } } });

function register<T extends mongoose.Schema>(name: string, schema: T) {
  return (mongoose.models[name] ?? model(name, schema)) as mongoose.Model<InferSchemaType<T>>;
}

export const User = register("User", userSchema);
export const Exercise = register("Exercise", exerciseSchema);
export const Workout = register("Workout", workoutSchema);
export const WorkoutLog = register("WorkoutLog", workoutLogSchema);
export const MealPlan = register("MealPlan", mealPlanSchema);
export const Food = register("Food", foodSchema);
export const Progress = register("Progress", progressSchema);
export const Goal = register("Goal", goalSchema);
export const Membership = register("Membership", membershipSchema);
export const Payment = register("Payment", paymentSchema);
export const Trainer = register("Trainer", trainerSchema);
export const Review = register("Review", reviewSchema);
export const Notification = register("Notification", notificationSchema);
