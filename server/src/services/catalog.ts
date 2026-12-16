import { Types, type FilterQuery } from "mongoose";
import { Exercise, Food, Trainer, Workout } from "../models/index.js";
import { HttpError } from "../middlewares/errors.js";
import { paginate } from "./pagination.js";
import type { CatalogQuery } from "../validators/catalog.js";

type Searchable = { name?: string; title?: string; description?: string };
function withSearch<T extends Searchable>(filter: FilterQuery<T>, search?: string): FilterQuery<T> {
  return search ? { ...filter, $text: { $search: search } } as FilterQuery<T> : filter;
}

export async function listExercises(query: CatalogQuery & { category?: string; difficulty?: string; muscleGroup?: string }) {
  const filter: FilterQuery<InstanceType<typeof Exercise>> = { isPublished: true };
  if (query.category) filter.category = query.category;
  if (query.difficulty) filter.difficulty = query.difficulty;
  if (query.muscleGroup) filter.muscleGroups = query.muscleGroup;
  return paginate(Exercise, query, withSearch(filter, query.search), ["name", "createdAt", "difficulty", "category"]);
}
export async function getExerciseById(id: string) {
  const item = await Exercise.findOne({ _id: new Types.ObjectId(id), isPublished: true }).lean().exec();
  if (!item) throw new HttpError(404, "Exercise not found", "NOT_FOUND");
  return item;
}
export async function getExerciseBySlug(slug: string) {
  const item = await Exercise.findOne({ slug, isPublished: true }).lean().exec();
  if (!item) throw new HttpError(404, "Exercise not found", "NOT_FOUND");
  return item;
}

export async function listWorkouts(query: CatalogQuery & { goal?: string; level?: string }) {
  const filter: FilterQuery<InstanceType<typeof Workout>> = { isPublished: true, owner: null };
  if (query.goal) filter.goal = query.goal;
  if (query.level) filter.level = query.level;
  return paginate(Workout, query, withSearch(filter, query.search), ["title", "createdAt", "durationWeeks"]);
}
export async function getWorkoutBySlug(slug: string) {
  const item = await Workout.findOne({ slug, isPublished: true, owner: null }).populate("exercises.exercise", "name slug muscleGroups equipment").lean().exec();
  if (!item) throw new HttpError(404, "Workout not found", "NOT_FOUND");
  return item;
}
export async function getWorkoutById(id: string) {
  const item = await Workout.findOne({ _id: new Types.ObjectId(id), isPublished: true, owner: null }).populate("exercises.exercise", "name slug muscleGroups equipment").lean().exec();
  if (!item) throw new HttpError(404, "Workout not found", "NOT_FOUND");
  return item;
}

export async function listFoods(query: CatalogQuery & { verified?: boolean }) {
  const filter: FilterQuery<InstanceType<typeof Food>> = query.verified ? { isVerified: true } : {};
  return paginate(Food, query, withSearch(filter, query.search), ["name", "normalizedName", "createdAt", "calories"]);
}
export async function getFoodById(id: string) {
  const item = await Food.findById(id).lean().exec();
  if (!item) throw new HttpError(404, "Food not found", "NOT_FOUND");
  return item;
}

export async function listTrainers(query: CatalogQuery & { specialty?: string }) {
  const filter: FilterQuery<InstanceType<typeof Trainer>> = { isPublished: true };
  if (query.specialty) filter.specialties = query.specialty;
  return paginate(Trainer, query, withSearch(filter, query.search), ["createdAt", "ratingAverage", "reviewCount"]);
}
export async function getTrainerById(id: string) {
  const item = await Trainer.findOne({ _id: new Types.ObjectId(id), isPublished: true }).populate("user", "displayName avatarUrl").lean().exec();
  if (!item) throw new HttpError(404, "Trainer not found", "NOT_FOUND");
  return item;
}
