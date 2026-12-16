import type { Request, Response } from "express";
import { z } from "zod";
import { catalogQuerySchema, idParamSchema, slugParamSchema } from "../validators/catalog.js";
import * as catalog from "../services/catalog.js";

const exerciseQuery = catalogQuerySchema.extend({ category: z.enum(["strength", "cardio", "mobility", "balance", "rehabilitation"]).optional(), difficulty: z.enum(["beginner", "intermediate", "advanced"]).optional(), muscleGroup: z.string().trim().min(1).max(50).optional() });
const workoutQuery = catalogQuerySchema.extend({ goal: z.enum(["strength", "hypertrophy", "endurance", "mobility", "general_fitness"]).optional(), level: z.enum(["beginner", "intermediate", "advanced"]).optional() });
const foodQuery = catalogQuerySchema.extend({ verified: z.enum(["true", "false"]).transform(v => v === "true").optional() });
const trainerQuery = catalogQuerySchema.extend({ specialty: z.string().trim().min(1).max(60).optional() });
const parse = <T extends z.ZodType>(schema: T, input: unknown): z.infer<T> => schema.parse(input);

export async function listExercises(req: Request, res: Response) { res.json({ data: await catalog.listExercises(parse(exerciseQuery, req.query)) }); }
export async function exerciseById(req: Request, res: Response) { const { id } = parse(idParamSchema, req.params); res.json({ data: await catalog.getExerciseById(id) }); }
export async function exerciseBySlug(req: Request, res: Response) { const { slug } = parse(slugParamSchema, req.params); res.json({ data: await catalog.getExerciseBySlug(slug) }); }
export async function listWorkouts(req: Request, res: Response) { res.json({ data: await catalog.listWorkouts(parse(workoutQuery, req.query)) }); }
export async function workoutById(req: Request, res: Response) { const { id } = parse(idParamSchema, req.params); res.json({ data: await catalog.getWorkoutById(id) }); }
export async function workoutBySlug(req: Request, res: Response) { const { slug } = parse(slugParamSchema, req.params); res.json({ data: await catalog.getWorkoutBySlug(slug) }); }
export async function listFoods(req: Request, res: Response) { res.json({ data: await catalog.listFoods(parse(foodQuery, req.query)) }); }
export async function foodById(req: Request, res: Response) { const { id } = parse(idParamSchema, req.params); res.json({ data: await catalog.getFoodById(id) }); }
export async function listTrainers(req: Request, res: Response) { res.json({ data: await catalog.listTrainers(parse(trainerQuery, req.query)) }); }
export async function trainerById(req: Request, res: Response) { const { id } = parse(idParamSchema, req.params); res.json({ data: await catalog.getTrainerById(id) }); }
