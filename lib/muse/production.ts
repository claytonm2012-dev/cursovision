export const productionStatuses = ["planejado", "gravado", "editado", "publicado"] as const;
export const recordingChecklist = [
  ["review", "Conferir funcionalidades, informações e valores do Muse"],
  ["script", "Revisar roteiro e testar o prompt"],
  ["setup", "Preparar câmera, microfone e captura de tela"],
  ["record", "Gravar fala e demonstração"],
  ["edit", "Revisar edição, legendas e áudio"],
  ["publish", "Conferir vídeo, materiais e publicação"],
] as const;
export const sceneFields = [
  ["t", "Tempo"], ["typeLabel", "Plano"], ["fala", "Fala"],
  ["quad", "Enquadramento / câmera"], ["tela", "Tela / gravação"],
  ["texto", "Texto na tela"], ["anim", "Animação"], ["trans", "Transição"],
  ["sfx", "Efeito sonoro"],
] as const;
export type Scene = Record<(typeof sceneFields)[number][0] | "type", string>;
export type Production = {
  id: string;
  revision?: number;
  hook: string;
  script: string;
  cta: string;
  caption: string;
  cover: string;
  status: typeof productionStatuses[number];
  checklist: string[];
  board: {dir: string[]; scenes: Scene[]} | null;
};
export const emptyProduction = (id: string): Production => ({
  id, hook: "", script: "", cta: "", caption: "", cover: "",
  status: "planejado", checklist: [], board: null,
});
