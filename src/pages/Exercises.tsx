import { ChangeEvent, FormEvent, useState } from "react";
import { PlusCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AdminExerciseResponse, createExercise, deleteExercise, uploadExerciseMedia } from "@/lib/api";

const selectClassName =
    "flex h-10 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600";

const textareaClassName =
    "flex min-h-24 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600";

const fileInputClassName =
    "flex h-10 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 file:mr-3 file:rounded-md file:border-0 file:bg-slate-800 file:px-3 file:py-1 file:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600";

type ExerciseMode = "reps" | "time";
type Difficulty = "beginner" | "intermediate" | "advanced";
type WorkoutType = "strength" | "cardio" | "hiit" | "stretching" | "yoga";
type EquipmentType = "home" | "gym";
type InjuryType = "none" | "back_pain" | "knee_issues" | "shoulder_issues" | "no_jumping";

function splitByComma(value: string): string[] {
    return value
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
}

function normalizeJsonText(value: string): string {
    const raw = (value || "").trim();
    if (!raw) return "";
    const match = raw.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    return match ? match[1].trim() : raw;
}

function parseJsonArray(value: string, fieldLabel: string): any[] {
    const raw = normalizeJsonText(value);
    if (!raw) return [];
    try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
        if (parsed && typeof parsed === "object") return [parsed];
        throw new Error(`${fieldLabel}: нужен JSON-массив или объект`);
    } catch (err: any) {
        throw new Error(err?.message || `Неверный JSON в поле: ${fieldLabel}`);
    }
}

export function Exercises() {
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [jsonHint, setJsonHint] = useState("");
    const [created, setCreated] = useState<AdminExerciseResponse | null>(null);
    const [fileInputKey, setFileInputKey] = useState(0);

    const [code, setCode] = useState("");
    const [nameRu, setNameRu] = useState("");
    const [nameEn, setNameEn] = useState("");
    const [descriptionRu, setDescriptionRu] = useState("");
    const [descriptionEn, setDescriptionEn] = useState("");
    const [beginnerTipRu, setBeginnerTipRu] = useState("");
    const [beginnerTipEn, setBeginnerTipEn] = useState("");

    const [mode, setMode] = useState<ExerciseMode>("reps");
    const [difficulty, setDifficulty] = useState<Difficulty>("beginner");
    const [status, setStatus] = useState("active");

    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

    const [mediaDurationSeconds, setMediaDurationSeconds] = useState("30");
    const [sets, setSets] = useState("3");
    const [reps, setReps] = useState("12");
    const [defaultDurationSeconds, setDefaultDurationSeconds] = useState("30");
    const [restSecondsAfter, setRestSecondsAfter] = useState("45");
    const [caloriesPerMinute, setCaloriesPerMinute] = useState("");

    const [movementType, setMovementType] = useState("");
    const [muscleGroups, setMuscleGroups] = useState("");
    const [workoutType, setWorkoutType] = useState("");
    const [equipment, setEquipment] = useState("");
    const [contraindications, setContraindications] = useState("");

    const [setPlanJson, setSetPlanJson] = useState("[]");
    const [setsRepsJson, setSetsRepsJson] = useState("[]");
    const [instructionsJson, setInstructionsJson] = useState("[]");
    const [commonMistakesJson, setCommonMistakesJson] = useState("[]");
    const [aiTechniqueRu, setAiTechniqueRu] = useState("");
    const [aiTechniqueEn, setAiTechniqueEn] = useState("");
    const [aiMistakesRu, setAiMistakesRu] = useState("");
    const [aiMistakesEn, setAiMistakesEn] = useState("");

    const setPlanTemplate = JSON.stringify(
        [{ set_no: 1, target_reps: 12, target_duration_seconds: null, rest_seconds_after: 45 }],
        null,
        2
    );
    const setsRepsTemplate = JSON.stringify(
        [{ set_no: 1, rest_seconds_after: 45, reps: [{ rep_no: 1, target_reps: 12, target_duration_seconds: null }] }],
        null,
        2
    );
    const instructionsTemplate = JSON.stringify(
        [{ step: 1, title: { ru: "Позиция", en: "Position" }, description: { ru: "Текст", en: "Text" } }],
        null,
        2
    );
    const commonMistakesTemplate = JSON.stringify(
        [{ title: { ru: "Ошибка", en: "Mistake" }, description: { ru: "Описание", en: "Description" } }],
        null,
        2
    );

    const handleFileChange =
        (setter: (file: File | null) => void) =>
        (event: ChangeEvent<HTMLInputElement>) => {
            setter(event.target.files?.[0] ?? null);
        };

    const resetForm = () => {
        setCode("");
        setNameRu("");
        setNameEn("");
        setDescriptionRu("");
        setDescriptionEn("");
        setBeginnerTipRu("");
        setBeginnerTipEn("");
        setMode("reps");
        setDifficulty("beginner");
        setStatus("active");
        setVideoFile(null);
        setThumbnailFile(null);
        setMediaDurationSeconds("30");
        setSets("3");
        setReps("12");
        setDefaultDurationSeconds("30");
        setRestSecondsAfter("45");
        setCaloriesPerMinute("");
        setMovementType("");
        setMuscleGroups("");
        setWorkoutType("");
        setEquipment("");
        setContraindications("");
        setSetPlanJson("[]");
        setSetsRepsJson("[]");
        setInstructionsJson("[]");
        setCommonMistakesJson("[]");
        setAiTechniqueRu("");
        setAiTechniqueEn("");
        setAiMistakesRu("");
        setAiMistakesEn("");
        setFileInputKey((x) => x + 1);
        setJsonHint("");
    };

    const applyJsonTemplate = (setter: (value: string) => void, template: string) => {
        setter(template);
        setError("");
        setJsonHint("Шаблон вставлен.");
    };

    const validateJsonField = (value: string, label: string) => {
        try {
            parseJsonArray(value, label);
            setError("");
            setJsonHint(`${label}: JSON корректный.`);
        } catch (err: any) {
            setJsonHint("");
            setError(err?.message || `Ошибка JSON в поле: ${label}`);
        }
    };

    const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSubmitting(true);
        setError("");
        setJsonHint("");
        setCreated(null);

        try {
            if (!videoFile || !thumbnailFile) {
                throw new Error("Нужно выбрать video и thumbnail файлы.");
            }

            const workoutTypeValues = splitByComma(workoutType).filter(
                (v): v is WorkoutType => ["strength", "cardio", "hiit", "stretching", "yoga"].includes(v)
            );
            const equipmentValues = splitByComma(equipment).filter(
                (v): v is EquipmentType => ["home", "gym"].includes(v)
            );
            const contraindicationValues = splitByComma(contraindications).filter(
                (v): v is InjuryType => ["none", "back_pain", "knee_issues", "shoulder_issues", "no_jumping"].includes(v)
            );

            const payload = {
                code: code.trim(),
                name: { ru: [nameRu.trim()], en: [nameEn.trim()] },
                description: { ru: [descriptionRu.trim()], en: [descriptionEn.trim()] },
                media: {
                    video_url: "pending://video",
                    thumbnail_url: "pending://thumbnail",
                    duration_seconds: Number(mediaDurationSeconds),
                    mode,
                },
                mode,
                defaults: {
                    sets: Number(sets),
                    reps: mode === "reps" ? Number(reps) : null,
                    duration_seconds: mode === "time" ? Number(defaultDurationSeconds) : null,
                    rest_seconds_after: Number(restSecondsAfter),
                    sets_reps: parseJsonArray(setsRepsJson, "defaults.sets_reps"),
                    set_plan: parseJsonArray(setPlanJson, "defaults.set_plan"),
                },
                beginner_tip: (beginnerTipRu.trim() || beginnerTipEn.trim())
                    ? { ru: [beginnerTipRu.trim()], en: [beginnerTipEn.trim()] }
                    : null,
                muscle_groups: splitByComma(muscleGroups),
                movement_type: movementType.trim() || null,
                workout_type: workoutTypeValues,
                equipment: equipmentValues,
                contraindications: contraindicationValues,
                difficulty,
                calories_per_minute: caloriesPerMinute.trim() ? Number(caloriesPerMinute) : null,
                instructions: parseJsonArray(instructionsJson, "instructions"),
                common_mistakes: parseJsonArray(commonMistakesJson, "common_mistakes"),
                ai_technique: (aiTechniqueRu.trim() || aiTechniqueEn.trim())
                    ? { ru: aiTechniqueRu.trim(), en: aiTechniqueEn.trim() }
                    : null,
                ai_mistakes: (aiMistakesRu.trim() || aiMistakesEn.trim())
                    ? { ru: aiMistakesRu.trim(), en: aiMistakesEn.trim() }
                    : null,
                status: status.trim() || "active",
            };

            const response = await createExercise(payload);
            const exerciseId = (response.id || response._id || "").toString();
            if (!exerciseId) {
                throw new Error("Упражнение создано, но id не пришел в ответе.");
            }

            try {
                await uploadExerciseMedia(exerciseId, {
                    video_file: videoFile,
                    thumbnail_file: thumbnailFile,
                    overwrite_existing: true,
                });
            } catch (uploadErr) {
                await deleteExercise(exerciseId);
                throw uploadErr;
            }

            setCreated(response);
            resetForm();
        } catch (err: any) {
            setError(err?.message || "Не удалось создать упражнение");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">Создание упражнения</h2>
                <p className="text-slate-400">Заполните все нужные поля и загрузите видео + thumbnail.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Форма упражнения</CardTitle>
                    <CardDescription>Поля на русском. JSON-поля можно валидировать и заполнять шаблонами.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form className="grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Код упражнения</label>
                            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="push_up_001" required />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Статус</label>
                            <select className={selectClassName} value={status} onChange={(e) => setStatus(e.target.value)}>
                                <option value="active">active</option>
                                <option value="inactive">inactive</option>
                                <option value="draft">draft</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Название (RU)</label>
                            <Input value={nameRu} onChange={(e) => setNameRu(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Название (EN)</label>
                            <Input value={nameEn} onChange={(e) => setNameEn(e.target.value)} required />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-200">Описание (RU)</label>
                            <textarea className={textareaClassName} value={descriptionRu} onChange={(e) => setDescriptionRu(e.target.value)} required />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-200">Описание (EN)</label>
                            <textarea className={textareaClassName} value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} required />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Подсказка новичку (RU)</label>
                            <Input value={beginnerTipRu} onChange={(e) => setBeginnerTipRu(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Подсказка новичку (EN)</label>
                            <Input value={beginnerTipEn} onChange={(e) => setBeginnerTipEn(e.target.value)} />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Режим</label>
                            <select className={selectClassName} value={mode} onChange={(e) => setMode(e.target.value as ExerciseMode)}>
                                <option value="reps">reps</option>
                                <option value="time">time</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Сложность</label>
                            <select className={selectClassName} value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
                                <option value="beginner">beginner</option>
                                <option value="intermediate">intermediate</option>
                                <option value="advanced">advanced</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Кол-во подходов (defaults.sets)</label>
                            <Input type="number" min={1} max={20} value={sets} onChange={(e) => setSets(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Отдых после подхода (сек)</label>
                            <Input type="number" min={0} max={600} value={restSecondsAfter} onChange={(e) => setRestSecondsAfter(e.target.value)} required />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Повторения (для reps)</label>
                            <Input type="number" min={1} value={reps} onChange={(e) => setReps(e.target.value)} disabled={mode === "time"} required={mode === "reps"} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Длительность (для time, сек)</label>
                            <Input
                                type="number"
                                min={5}
                                value={defaultDurationSeconds}
                                onChange={(e) => setDefaultDurationSeconds(e.target.value)}
                                disabled={mode === "reps"}
                                required={mode === "time"}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Длительность media (сек)</label>
                            <Input type="number" min={1} max={3600} value={mediaDurationSeconds} onChange={(e) => setMediaDurationSeconds(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Калории в минуту</label>
                            <Input type="number" min={0} step="0.1" value={caloriesPerMinute} onChange={(e) => setCaloriesPerMinute(e.target.value)} />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-200">Видео файл</label>
                            <input key={`video-${fileInputKey}`} type="file" accept="video/*" className={fileInputClassName} onChange={handleFileChange(setVideoFile)} required />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-200">Thumbnail файл</label>
                            <input key={`thumb-${fileInputKey}`} type="file" accept="image/*" className={fileInputClassName} onChange={handleFileChange(setThumbnailFile)} required />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Тип движения (movement_type)</label>
                            <Input value={movementType} onChange={(e) => setMovementType(e.target.value)} placeholder="push/pull/core..." />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Группы мышц (через запятую)</label>
                            <Input value={muscleGroups} onChange={(e) => setMuscleGroups(e.target.value)} placeholder="chest,triceps,shoulders" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Тип тренировки (через запятую)</label>
                            <Input value={workoutType} onChange={(e) => setWorkoutType(e.target.value)} placeholder="strength,hiit" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Оборудование (через запятую)</label>
                            <Input value={equipment} onChange={(e) => setEquipment(e.target.value)} placeholder="home,gym" />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-200">Противопоказания (через запятую)</label>
                            <Input value={contraindications} onChange={(e) => setContraindications(e.target.value)} placeholder="none,back_pain,knee_issues,shoulder_issues,no_jumping" />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-200">defaults.set_plan (JSON)</label>
                            <textarea className={textareaClassName} value={setPlanJson} onChange={(e) => setSetPlanJson(e.target.value)} />
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" onClick={() => applyJsonTemplate(setSetPlanJson, setPlanTemplate)}>Шаблон</Button>
                                <Button type="button" variant="outline" onClick={() => validateJsonField(setPlanJson, "defaults.set_plan")}>Проверить JSON</Button>
                            </div>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-200">defaults.sets_reps (JSON)</label>
                            <textarea className={textareaClassName} value={setsRepsJson} onChange={(e) => setSetsRepsJson(e.target.value)} />
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" onClick={() => applyJsonTemplate(setSetsRepsJson, setsRepsTemplate)}>Шаблон</Button>
                                <Button type="button" variant="outline" onClick={() => validateJsonField(setsRepsJson, "defaults.sets_reps")}>Проверить JSON</Button>
                            </div>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-200">instructions (JSON)</label>
                            <textarea className={textareaClassName} value={instructionsJson} onChange={(e) => setInstructionsJson(e.target.value)} />
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" onClick={() => applyJsonTemplate(setInstructionsJson, instructionsTemplate)}>Шаблон</Button>
                                <Button type="button" variant="outline" onClick={() => validateJsonField(instructionsJson, "instructions")}>Проверить JSON</Button>
                            </div>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-200">common_mistakes (JSON)</label>
                            <textarea className={textareaClassName} value={commonMistakesJson} onChange={(e) => setCommonMistakesJson(e.target.value)} />
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" onClick={() => applyJsonTemplate(setCommonMistakesJson, commonMistakesTemplate)}>Шаблон</Button>
                                <Button type="button" variant="outline" onClick={() => validateJsonField(commonMistakesJson, "common_mistakes")}>Проверить JSON</Button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">AI техника (RU)</label>
                            <textarea className={textareaClassName} value={aiTechniqueRu} onChange={(e) => setAiTechniqueRu(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">AI техника (EN)</label>
                            <textarea className={textareaClassName} value={aiTechniqueEn} onChange={(e) => setAiTechniqueEn(e.target.value)} />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">AI ошибки (RU)</label>
                            <textarea className={textareaClassName} value={aiMistakesRu} onChange={(e) => setAiMistakesRu(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">AI ошибки (EN)</label>
                            <textarea className={textareaClassName} value={aiMistakesEn} onChange={(e) => setAiMistakesEn(e.target.value)} />
                        </div>

                        {error ? <p className="md:col-span-2 text-sm text-rose-400">{error}</p> : null}
                        {jsonHint ? <p className="md:col-span-2 text-sm text-sky-400">{jsonHint}</p> : null}
                        {created ? (
                            <p className="md:col-span-2 text-sm text-emerald-400">
                                Упражнение создано: <span className="font-semibold">{created.code}</span>
                            </p>
                        ) : null}
                        <div className="md:col-span-2 flex justify-end">
                            <Button type="submit" disabled={submitting}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                {submitting ? "Создание..." : "Создать упражнение"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
