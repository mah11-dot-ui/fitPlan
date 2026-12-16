"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ArrowLeft, ArrowRight, CircleHelp, LoaderCircle, LockKeyhole, Search } from "lucide-react";
import { apiGet, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type Page<T> = { items: T[]; pagination: { page: number; totalPages: number; totalItems: number } };
type Exercise = { _id: string; slug: string; name: string; description: string; category: string; difficulty: string; muscleGroups: string[]; equipment: string[]; mediaUrl?: string };
type Workout = { _id: string; slug: string; title: string; description: string; level: string; goal: string; durationWeeks: number; exercises: { exercise: { name: string }; sets?: number; reps?: string }[] };
type Food = { _id: string; name: string; brand?: string; calories: number; serving: { amount: number; unit: string }; macros: { proteinG: number; carbohydratesG: number; fatG: number } };
type Trainer = { _id: string; headline?: string; bio?: string; specialties: string[]; yearsExperience: number; ratingAverage: number; reviewCount: number; user?: { displayName: string; avatarUrl?: string } };
type Profile = { email: string; displayName: string; role: string; avatarUrl?: string; heightCm?: number; units: string };
type AdminUser = { _id: string; email: string; displayName: string; role: string; createdAt: string };

function DataState({ error, retry }: { error: unknown; retry?: () => void }) {
  const message = error instanceof Error ? error.message : "Something went wrong.";
  return <div className="mt-8 rounded-xl border border-white/10 bg-[#151816] p-7 text-center"><CircleHelp className="mx-auto text-amber-300" size={22}/><p className="mt-3 text-sm font-semibold">Couldn’t load this data</p><p className="mx-auto mt-2 max-w-md text-xs leading-5 text-white/45">{message}</p>{retry&&<button onClick={retry} className="mt-4 rounded-lg border border-white/15 px-4 py-2 text-xs hover:border-lime-300 hover:text-lime-300">Try again</button>}</div>;
}
function LoadingState() { return <div className="mt-8 flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#151816] p-12 text-sm text-white/55"><LoaderCircle className="animate-spin text-lime-300" size={17}/> Loading from FitLife API…</div>; }
function EmptyState({ label }: { label: string }) { return <div className="mt-8 rounded-xl border border-white/10 bg-[#151816] p-12 text-center"><Search className="mx-auto text-white/30" size={20}/><p className="mt-3 text-sm font-semibold">No {label} published yet</p><p className="mt-2 text-xs text-white/40">This catalog will show records when they are added through the API.</p></div>; }

export function CatalogView({ kind, title }: { kind: "exercises"|"workouts"|"foods"|"trainers"; title: string }) {
  const result = useQuery({ queryKey: ["catalog", kind], queryFn: ({ signal }) => apiGet<Page<Exercise|Workout|Food|Trainer>>(`/${kind}?page=1&limit=12`, signal) });
  if (result.isPending) return <LoadingState/>;
  if (result.isError) return <DataState error={result.error} retry={() => void result.refetch()}/>;
  if (!result.data.items.length) return <EmptyState label={kind}/>;
  return <section className="mt-8"><div className="mb-4 flex items-center justify-between"><p className="text-xs text-white/45">{result.data.pagination.totalItems} results from FitLife API</p><span className="rounded-full border border-lime-300/20 bg-lime-300/5 px-2.5 py-1 text-[9px] font-bold text-lime-300">LIVE CATALOG</span></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{result.data.items.map(item=>{
    if(kind==="exercises") { const x=item as Exercise; return <article key={x._id} className="rounded-xl border border-white/10 bg-[#151816] p-5"><div className="flex items-start justify-between"><span className="rounded-full bg-lime-300/10 px-2.5 py-1 text-[9px] font-bold uppercase text-lime-300">{x.category}</span><span className="text-[9px] uppercase tracking-wider text-white/35">{x.difficulty}</span></div><h2 className="mt-4 text-lg font-bold">{x.name}</h2><p className="mt-2 line-clamp-3 text-xs leading-5 text-white/45">{x.description||"Exercise details will be added soon."}</p><div className="mt-4 flex flex-wrap gap-1.5">{x.muscleGroups.map(g=><span key={g} className="rounded-md bg-white/[.05] px-2 py-1 text-[9px] text-white/50">{g}</span>)}</div></article>; }
    if(kind==="workouts") { const w=item as Workout; return <article key={w._id} className="rounded-xl border border-white/10 bg-[#151816] p-5"><div className="flex items-start justify-between"><span className="rounded-full bg-lime-300/10 px-2.5 py-1 text-[9px] font-bold uppercase text-lime-300">{w.goal.replaceAll("_"," ")}</span><span className="text-[9px] uppercase text-white/35">{w.level}</span></div><h2 className="mt-4 text-lg font-bold">{w.title}</h2><p className="mt-2 line-clamp-2 text-xs leading-5 text-white/45">{w.description||"A coach-built plan from the FitLife library."}</p><p className="mt-4 text-[10px] text-white/45">{w.durationWeeks} weeks · {w.exercises.length} exercises</p><Link href={`/workout-programs/${w.slug}`} className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-lime-300">View program <ArrowRight size={13}/></Link></article>; }
    if(kind==="foods") { const f=item as Food; return <article key={f._id} className="rounded-xl border border-white/10 bg-[#151816] p-5"><span className="text-[9px] font-bold uppercase tracking-wider text-lime-300">Nutrition database</span><h2 className="mt-3 text-lg font-bold">{f.name}</h2><p className="mt-1 text-[10px] text-white/40">{f.brand||"Generic"} · {f.serving.amount} {f.serving.unit}</p><p className="mt-5 text-2xl font-black">{f.calories}<span className="ml-1 text-xs font-medium text-white/40">kcal</span></p><div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-[10px] text-white/45"><span>Protein <b className="block text-white">{f.macros.proteinG}g</b></span><span>Carbs <b className="block text-white">{f.macros.carbohydratesG}g</b></span><span>Fat <b className="block text-white">{f.macros.fatG}g</b></span></div></article>; }
    const t=item as Trainer; return <article key={t._id} className="rounded-xl border border-white/10 bg-[#151816] p-5"><div className="flex items-center gap-3"><div className="grid size-12 place-items-center rounded-full bg-lime-300/10 text-lg font-black text-lime-300">{t.user?.displayName?.slice(0,1)||"T"}</div><div><h2 className="font-bold">{t.user?.displayName||"FitLife trainer"}</h2><p className="mt-1 text-[10px] text-white/45">{t.headline||"Certified coach"}</p></div></div><p className="mt-4 line-clamp-3 text-xs leading-5 text-white/45">{t.bio||"Trainer profile details coming soon."}</p><p className="mt-4 text-[10px] text-lime-300">{t.yearsExperience} years experience · {t.ratingAverage.toFixed(1)} ★ ({t.reviewCount} reviews)</p><Link href={`/trainers/${t._id}`} className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-lime-300">View profile <ArrowRight size={13}/></Link></article>;
  })}</div></section>;
}

export function DetailView({ kind, keyValue }: { kind: "workouts"|"exercises"|"trainers"; keyValue: string }) {
  const path=kind==="trainers"?`/${kind}/${encodeURIComponent(keyValue)}`:`/${kind}/slug/${encodeURIComponent(keyValue)}`;
  const result=useQuery({queryKey:["catalog",kind,keyValue],queryFn:({signal})=>apiGet<Workout|Exercise|Trainer>(path,signal)});
  if(result.isPending)return <LoadingState/>;
  if(result.isError)return <DataState error={result.error} retry={()=>void result.refetch()}/>;
  const item=result.data;
  const heading="title" in item?item.title:"name" in item?item.name:item.user?.displayName||"Trainer profile";
  const description="description" in item?item.description:"bio" in item?item.bio:item.headline;
  return <article className="mt-8 max-w-3xl rounded-xl border border-white/10 bg-[#151816] p-6"><span className="text-[10px] font-bold uppercase tracking-wider text-lime-300">{kind} · API record</span><h2 className="mt-3 text-2xl font-bold">{heading}</h2><p className="mt-4 text-sm leading-7 text-white/55">{description||"More details will be added to this record."}</p>{"exercises" in item&&<ul className="mt-5 grid gap-2">{item.exercises.map((x,i)=><li key={i} className="rounded-lg bg-white/[.04] p-3 text-xs">{x.exercise.name}{x.sets?` · ${x.sets} sets`:""}{x.reps?` × ${x.reps}`:""}</li>)}</ul>}<Link href={kind==="workouts"?"/workout-programs":kind==="exercises"?"/exercise-library":"/trainers"} className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-lime-300"><ArrowLeft size={13}/> Back to {kind}</Link></article>;
}

export function ProfileView({ dashboard=false }: {dashboard?:boolean}) {
  const result=useQuery({queryKey:["profile","me"],queryFn:({signal})=>apiGet<Profile>("/users/me",signal),retry:false});
  if(result.isPending)return <LoadingState/>;
  if(result.isError&&result.error instanceof ApiError&&result.error.status===401)return <div className="mt-8 rounded-xl border border-white/10 bg-[#151816] p-6"><LockKeyhole className="text-lime-300"/><h2 className="mt-3 text-lg font-bold">Sign in to view your {dashboard?"dashboard":"profile"}</h2><p className="mt-2 text-sm text-white/45">Your personal records only load after the API confirms your session.</p><Link className="mt-5 inline-flex rounded-lg bg-lime-300 px-4 py-2.5 text-xs font-bold text-black" href="/sign-in">Sign in <ArrowRight className="ml-2" size={14}/></Link></div>;
  if(result.isError)return <DataState error={result.error} retry={()=>void result.refetch()}/>;
  return <div className="mt-8 grid gap-4 lg:grid-cols-2"><section className="rounded-xl border border-white/10 bg-[#151816] p-6"><div className="flex items-center gap-4"><div className="grid size-14 place-items-center rounded-full bg-lime-300/10 text-xl font-black text-lime-300">{result.data.displayName.slice(0,1).toUpperCase()}</div><div><h2 className="text-lg font-bold">{result.data.displayName}</h2><p className="mt-1 text-xs text-white/45">{result.data.email}</p></div></div><div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-4"><div><p className="text-[10px] text-white/40">Account role</p><p className="mt-1 text-sm capitalize">{result.data.role}</p></div><div><p className="text-[10px] text-white/40">Units</p><p className="mt-1 text-sm capitalize">{result.data.units}</p></div>{result.data.heightCm&&<div><p className="text-[10px] text-white/40">Height</p><p className="mt-1 text-sm">{result.data.heightCm} cm</p></div>}</div></section><section className="rounded-xl border border-white/10 bg-[#151816] p-6"><Activity className="text-lime-300" size={18}/><h2 className="mt-4 font-bold">Training data</h2><p className="mt-2 text-xs leading-5 text-white/45">Your account profile is connected. Workout history, goals, meals, and progress will appear here when their member API endpoints are implemented.</p></section></div>;
}

const authSchema=z.object({name:z.string().trim().max(100).optional(),email:z.string().trim().email("Enter a valid email address"),password:z.string().min(8,"Use at least 8 characters").max(128)});
type AuthFormValues=z.infer<typeof authSchema>;
export function AuthForm({ mode }: {mode:"sign-in"|"sign-up"}) {
  const router=useRouter(); const [serverError,setServerError]=useState(""); const signup=mode==="sign-up";
  const form=useForm<AuthFormValues>({resolver:zodResolver(authSchema),defaultValues:{name:"",email:"",password:""}});
  const submit=form.handleSubmit(async values=>{
    setServerError("");
    if(signup&&!values.name?.trim()){form.setError("name",{message:"Enter your name"});return;}
    const result=signup?await authClient.signUp.email({name:values.name!.trim(),email:values.email,password:values.password}):await authClient.signIn.email({email:values.email,password:values.password});
    if(result.error){setServerError(result.error.message||"Authentication failed. Please try again.");return;}
    router.replace("/dashboard");
  });
  return <div className="mx-auto mt-10 w-full max-w-md rounded-2xl border border-white/10 bg-[#151816] p-6 sm:p-8"><div className="grid size-10 place-items-center rounded-xl bg-lime-300 text-black"><Activity size={19}/></div><h2 className="mt-5 text-2xl font-black">{signup?"Create your account":"Welcome back"}</h2><p className="mt-2 text-xs text-white/45">{signup?"Your FitLife journey starts with the basics.":"Sign in to load your personal FitLife data."}</p><form onSubmit={submit} className="mt-6 grid gap-4">{signup&&<label className="text-xs text-white/65">Name<input {...form.register("name")} autoComplete="name" className="form-input"/>{form.formState.errors.name&&<span className="form-error">{form.formState.errors.name.message}</span>}</label>}<label className="text-xs text-white/65">Email<input {...form.register("email")} autoComplete="email" type="email" className="form-input"/>{form.formState.errors.email&&<span className="form-error">{form.formState.errors.email.message}</span>}</label><label className="text-xs text-white/65">Password<input {...form.register("password")} autoComplete={signup?"new-password":"current-password"} type="password" className="form-input"/>{form.formState.errors.password&&<span className="form-error">{form.formState.errors.password.message}</span>}</label>{serverError&&<p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-xs text-red-200">{serverError}</p>}<button disabled={form.formState.isSubmitting} className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-lime-300 px-4 py-3 text-sm font-bold text-black disabled:opacity-60">{form.formState.isSubmitting&&<LoaderCircle className="animate-spin" size={15}/ >}{signup?"Create account":"Sign in"}<ArrowRight size={15}/></button></form><p className="mt-5 text-center text-xs text-white/45">{signup?"Already a member?":"New to FitLife?"} <Link className="font-semibold text-lime-300" href={signup?"/sign-in":"/sign-up"}>{signup?"Sign in":"Create account"}</Link></p></div>;
}

export function AdminUsersView() {
  const result=useQuery({queryKey:["admin","users"],queryFn:({signal})=>apiGet<Page<AdminUser>>("/admin/users?page=1&limit=20",signal),retry:false});
  if(result.isPending)return <LoadingState/>;
  if(result.isError)return <DataState error={result.error} retry={()=>void result.refetch()}/>;
  if(!result.data.items.length)return <EmptyState label="users"/>;
  return <div className="mt-8 overflow-x-auto rounded-xl border border-white/10 bg-[#151816]"><table className="w-full min-w-[600px] text-left"><thead><tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-white/40">{["Name","Email","Role","Joined"].map(x=><th className="px-5 py-4" key={x}>{x}</th>)}</tr></thead><tbody>{result.data.items.map(user=><tr key={user._id} className="border-b border-white/[.05] last:border-0"><td className="px-5 py-4 text-xs font-semibold">{user.displayName}</td><td className="px-5 py-4 text-xs text-white/55">{user.email}</td><td className="px-5 py-4 text-xs capitalize text-lime-300">{user.role}</td><td className="px-5 py-4 text-xs text-white/45">{new Date(user.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table><p className="border-t border-white/10 px-5 py-3 text-[10px] text-white/35">{result.data.pagination.totalItems} users · Live admin API</p></div>;
}

