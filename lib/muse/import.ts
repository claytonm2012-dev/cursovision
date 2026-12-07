import {defaultCourse, type Course} from "../model";
import {readDB, writeDB} from "../store";
import {museId, museModules, museTitle} from "./catalog";
import {emptyProduction, type Production} from "./production";
import source from "./episodes.json";

const episodeId = (n: number) => "muse-ep-" + String(n).padStart(2, "0");
const boards: Record<string, Production["board"]> = source.BOARDS;

export function plannedMuseModules(): Course["modules"] {
  return museModules.map(([category, title]) => ({
      id: "muse-" + category, title, published: false,
      lessons: source.VIDEOS.filter(episode => episode.cat === category).map(episode => ({
        id: episodeId(episode.n), title: episode.title, description: episode.obj,
        video: "", published: false,
        muse: {
          episode: episode.n, category: source.CATS[episode.cat as keyof typeof source.CATS].label,
          level: episode.level, duration: episode.dur, steps: episode.steps,
          prompts: [episode.prompt], example: episode.result, comingSoon: true, reviewed: false,
        },
      })),
    }));
}

function draft(): Course {
  return {
    ...defaultCourse, id: museId, title: museTitle,
    description: "Da primeira conversa às automações profissionais, com tutoriais e prompts para aplicar o Muse AI na prática.",
    materials: [], modules: plannedMuseModules(),
  };
}

export async function academyWithMuse(actor: string) {
  const current = await readDB();
  if (current.courses.some(course => course.id === museId)) return current;
  return writeDB(db => {
    if (db.courses.some(course => course.id === museId)) return db;
    db.courses.push(draft());
    for (const episode of source.VIDEOS) {
      const id = episodeId(episode.n);
      const {hook, script, cta, caption, cover} = episode;
      db.studio.push({...emptyProduction(id), hook, script, cta, caption, cover, board: boards[episode.n] ?? null});
    }
    db.audit.push({id: "muse-import-v1", actor, action: "importação do curso", subject: museId, created: new Date().toISOString()});
    return db;
  }, true);
}
