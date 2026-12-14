// Dados fictícios usados na demonstração.
export const initialData = {
  name: "Mariana Oliveira",
  email: "mariana.oliveira@email.com",
  age: 17,
  school: "Ensino médio",
  last: "2026-11-08",
  cycle: 28,
  duration: 5,
  goal: "both",
  mood: "",
  notes: {},
  prefs: { notifications: true, breaks: true, cycle: false },
  tasks: [
    {
      id: 1,
      title: "Matemática · Funções",
      time: "09:00",
      duration: 50,
      type: "Revisão",
      day: 1,
      done: true,
    },
    {
      id: 2,
      title: "Biologia · Citologia",
      time: "10:00",
      duration: 45,
      type: "Leitura ativa",
      day: 1,
      done: false,
    },
    {
      id: 3,
      title: "Pausa para você",
      time: "10:45",
      duration: 15,
      type: "Descanso",
      day: 1,
      done: false,
    },
    {
      id: 4,
      title: "Redação · Desenvolvimento",
      time: "14:00",
      duration: 50,
      type: "Prática",
      day: 1,
      done: false,
    },
    {
      id: 5,
      title: "Química · Termoquímica",
      time: "09:00",
      duration: 50,
      type: "Exercícios",
      day: 2,
      done: false,
    },
    {
      id: 6,
      title: "História · Iluminismo",
      time: "14:00",
      duration: 45,
      type: "Revisão",
      day: 3,
      done: false,
    },
    {
      id: 7,
      title: "Inglês · Leitura",
      time: "09:00",
      duration: 30,
      type: "Leitura ativa",
      day: 4,
      done: false,
    },
  ],
};
export const recommendations = [
  [
    "Estudos",
    "Aprenda explicando",
    "Explique um conteúdo com suas próprias palavras.",
    "Escolha um tema, explique de forma simples, identifique dúvidas e revise.",
  ],
  [
    "Concentração",
    "Um foco de cada vez",
    "Experimente um bloco curto de foco e uma pausa.",
    "Escolha uma tarefa, silencie notificações e comece com 10 a 25 minutos.",
  ],
  [
    "Bem-estar",
    "Dê espaço às pausas",
    "Descanse os olhos e cuide do seu corpo.",
    "Entre as atividades, levante, beba água e olhe para longe da tela.",
  ],
  [
    "Organização",
    "Menos tarefas, mais clareza",
    "Escolha três prioridades possíveis para hoje.",
    "Distribua suas prioridades em blocos realistas e reserve espaço para imprevistos.",
  ],
  [
    "Estudos",
    "Revisar para lembrar",
    "Recorde o conteúdo antes de consultar o material.",
    "Escreva o que lembra, confira as dúvidas e revise em intervalos.",
  ],
  [
    "Bem-estar",
    "Escute o seu ritmo",
    "Adapte suas metas à sua disposição.",
    "Observe seu sono, seu bem-estar e sua energia. Seu ciclo não determina sua capacidade de aprender.",
  ],
];
export const weekdays = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta"];
export const phases = ["Menstrual", "Folicular", "Ovulatória", "Lútea"];
export function phaseAt(date, data) {
  const days = Math.floor(
    (new Date(`${date}T12:00:00`) - new Date(`${data.last}T12:00:00`)) /
      86400000,
  );
  const day =
    (((days % Number(data.cycle)) + Number(data.cycle)) % Number(data.cycle)) +
    1;
  const index =
    day <= Number(data.duration)
      ? 0
      : day < Number(data.cycle) - 14
        ? 1
        : day <= Number(data.cycle) - 12
          ? 2
          : 3;
  return { day, index, name: phases[index] };
}
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
