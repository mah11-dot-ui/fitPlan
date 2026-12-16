import { Router } from "express";
import * as controller from "../controllers/catalog.js";

export const catalogRouter = Router();
const exercises = Router();
exercises.get("/", controller.listExercises);
exercises.get("/slug/:slug", controller.exerciseBySlug);
exercises.get("/:id", controller.exerciseById);
const workouts = Router();
workouts.get("/", controller.listWorkouts);
workouts.get("/slug/:slug", controller.workoutBySlug);
workouts.get("/:id", controller.workoutById);
const foods = Router();
foods.get("/", controller.listFoods);
foods.get("/:id", controller.foodById);
const trainers = Router();
trainers.get("/", controller.listTrainers);
trainers.get("/:id", controller.trainerById);

catalogRouter.use("/exercises", exercises);
catalogRouter.use("/workouts", workouts);
catalogRouter.use("/foods", foods);
catalogRouter.use("/trainers", trainers);
