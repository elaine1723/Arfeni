import { useEffect, useState } from "react";
import {
  Home,
  BookOpen,
  CalendarDays,
  Sparkles,
  ChartNoAxesCombined,
  UserRound,
  Settings,
  LogOut,
  Bell,
  ArrowRight,
  Leaf,
  Heart,
  LockKeyhole,
  Clock3,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  initialData,
  weekdays,
  phases,
  recommendations,
  phaseAt,
  localDate,
} from "./data";
import {
  Tabs,
  Heading,
  Card,
  Field,
  Task,
  Progress,
  Modal,
  MoodPicker,
} from "./components";

const navigation = [
  ["inicio", "Início", Home],
  ["cronograma", "Cronograma de estudos", BookOpen],
  ["calendario", "Calendário menstrual", CalendarDays],
  ["recomendacoes", "Recomendações", Sparkles],
  ["ia", "Acompanhamento por IA", ChartNoAxesCombined],
  ["perfil", "Perfil", UserRound],
  ["configuracoes", "Configurações", Settings],
];
const formValues = (e) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
};
function loadData() {
  try {
    const saved = JSON.parse(sessionStorage.getItem("arfeni-react"));
    return saved
      ? {
          ...initialData,
          ...saved,
          prefs: { ...initialData.prefs, ...saved.prefs },
        }
      : structuredClone(initialData);
  } catch {
    return structuredClone(initialData);
  }
}

export default function App() {
  const [data, setData] = useState(loadData);
  const [page, setPage] = useState(() => location.hash.slice(1) || "inicio");
  const [tabs, setTabs] = useState({});
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const [seconds, setSeconds] = useState(1500);
  const [running, setRunning] = useState(false);
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [selected, setSelected] = useState(localDate());
  const [step, setStep] = useState(0);
  const [plan, setPlan] = useState(null);
  const today = localDate();
  const phase = phaseAt(today, data);
  const dayTasks = data.tasks.filter((task) => task.day === 1);
  const title = navigation.find((item) => item[0] === page)?.[1];
  const tab = (key, fallback) => tabs[key] || fallback;
  const chooseTab = (key, value) =>
    setTabs((current) => ({ ...current, [key]: value }));
  const update = (values) => setData((current) => ({ ...current, ...values }));
  const notify = (message) => setToast(message);
  const go = (target) => {
    location.hash = target;
    setPage(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const editTask = (task = null, day = 1) =>
    setModal({ type: "task", task, day });
  const toggleTask = (id) =>
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    }));
  const taskList = (tasks, editable = false) =>
    tasks.map((task) => (
      <Task
        key={task.id}
        task={task}
        onToggle={toggleTask}
        onEdit={editable ? editTask : undefined}
      />
    ));
  const link = (text, target) => (
    <button className="text-link" onClick={() => go(target)}>
      {text}
      <ArrowRight />
    </button>
  );
  const sectionTabs = (key, options) => (
    <Tabs
      options={options}
      value={tab(key, options[0])}
      onChange={(value) => chooseTab(key, value)}
    />
  );

  useEffect(() => {
    sessionStorage.setItem("arfeni-react", JSON.stringify(data));
  }, [data]);
  useEffect(() => {
    const change = () => setPage(location.hash.slice(1) || "inicio");
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(
      () => setSeconds((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => clearInterval(timer);
  }, [running]);
  useEffect(() => {
    if (seconds === 0 && running) {
      setRunning(false);
      notify("Seu momento de foco terminou. Que tal uma pausa?");
    }
  }, [seconds, running]);

  function calendar() {
    const offset = (month.getDay() + 6) % 7;
    const total = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0,
    ).getDate();
    return (
      <div className="cal big">
        <header>
          <h3>
            {month.toLocaleDateString("pt-BR", {
              month: "long",
              year: "numeric",
            })}
          </h3>
          <div>
            <button
              aria-label="Mês anterior"
              onClick={() =>
                setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))
              }
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="Próximo mês"
              onClick={() =>
                setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))
              }
            >
              <ChevronRight />
            </button>
          </div>
        </header>
        <div className="cal-grid">
          {["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"].map((day) => (
            <span className="weekday" key={day}>
              {day}
            </span>
          ))}
          {Array.from(
            { length: Math.ceil((offset + total) / 7) * 7 },
            (_, index) => {
              const number = index - offset + 1;
              const date = new Date(
                month.getFullYear(),
                month.getMonth(),
                number,
              );
              const key = localDate(date);
              const valid = number > 0 && number <= total;
              const p = phaseAt(key, data);
              return (
                <button
                  key={key}
                  disabled={!valid}
                  aria-label={date.toLocaleDateString("pt-BR")}
                  className={`day ${valid ? ["period", "follicular", "ovulation", "luteal"][p.index] : "outside"} ${key === today ? "today" : ""} ${key === selected ? "selected" : ""}`}
                  onClick={() => {
                    setSelected(key);
                    chooseTab("calendar", "Meus registros");
                  }}
                >
                  {date.getDate()}
                </button>
              );
            },
          )}
        </div>
        <div className="legend">
          {phases.map((name, index) => (
            <span key={name}>
              <i
                style={{
                  background: ["#b82658", "#e779a0", "#f1d590", "#ecadc3"][
                    index
                  ],
                }}
              />
              {name}
            </span>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 24 }}>
          Fases estimadas com base nos seus registros. Seu ciclo pode variar.
        </p>
      </div>
    );
  }

  function home() {
    const mode = tab("home", "Hoje");
    return (
      <>
        <Heading
          title={`Olá, ${data.name.split(" ")[0]}.`}
          subtitle="O que merece sua atenção agora?"
        />
        {sectionTabs("home", ["Hoje", "Meu foco", "Bem-estar"])}
        {mode === "Hoje" ? (
          <div className="clean-grid">
            <Card
              title="Suas próximas atividades"
              action={
                <button className="primary" onClick={() => editTask()}>
                  <Plus />
                  Adicionar
                </button>
              }
            >
              {taskList(dayTasks.filter((task) => !task.done).slice(0, 3))}
              {!dayTasks.some((task) => !task.done) && (
                <p className="empty">
                  Tudo concluído por hoje. Você merece uma pausa. ♡
                </p>
              )}
              <Progress tasks={dayTasks} />
              <div className="planning-footer">
                {link("Ver todas as atividades", "cronograma")}
              </div>
            </Card>
            <aside className="cycle-overview content-reveal">
              <div>
                <div className="eyebrow">Fase estimada do seu ciclo</div>
                <h2>{phase.name}</h2>
                <p>
                  Dia {phase.day} · ciclo de {data.cycle} dias
                </p>
                <div style={{ marginTop: 25 }}>
                  {link("Abrir calendário", "calendario")}
                </div>
              </div>
              <div className="bee-circle">
                <img src="assets/logo.png" alt="Flor-abelha Arfeni" />
              </div>
            </aside>
          </div>
        ) : mode === "Meu foco" ? (
          <div className="clean-grid">
            <Card title="Uma tarefa de cada vez">
              <p>Reserve um momento para se concentrar.</p>
              <div className="timer-stage">
                <span className="timer-value">
                  {String(Math.floor(seconds / 60)).padStart(2, "0")}:
                  {String(seconds % 60).padStart(2, "0")}
                </span>
                <div className="row">
                  <button
                    className="secondary"
                    onClick={() => {
                      setRunning(false);
                      setSeconds(1500);
                    }}
                  >
                    Reiniciar
                  </button>
                  <button
                    className="primary"
                    onClick={() => {
                      if (!seconds) setSeconds(1500);
                      setRunning((value) => !value);
                    }}
                  >
                    {running ? "Pausar" : "Começar"}
                  </button>
                </div>
                <span className={`focus-orbit ${running ? "running" : ""}`} />
              </div>
            </Card>
            <Card title="Um plano para o seu ritmo." className="focus-overview">
              <p>Organize o próximo passo do seu estudo.</p>
              <div style={{ marginTop: 25 }}>
                {link("Montar meu plano", "ia")}
              </div>
            </Card>
          </div>
        ) : (
          <Card title="Como você está hoje?" className="wellbeing-focus">
            <p>Escolha o que mais combina com seu momento.</p>
            <MoodPicker
              value={data.mood}
              onChange={(mood) => update({ mood })}
            />
            <button
              className="primary"
              onClick={() => setModal({ type: "mood" })}
            >
              Completar meu registro
            </button>
          </Card>
        )}
      </>
    );
  }

  function schedule() {
    return (
      <>
        <Heading
          title="Seu tempo, com mais leveza."
          subtitle="Organize seus estudos e reserve espaço para descansar."
        >
          <button className="primary" onClick={() => editTask()}>
            <Plus />
            Nova atividade
          </button>
        </Heading>
        {sectionTabs("schedule", ["Diária", "Semanal"])}
        {tab("schedule", "Diária") === "Diária" ? (
          <div className="single-focus">
            <Card title="Seu planejamento de hoje">
              {taskList(
                dayTasks
                  .filter((task) => !task.done)
                  .sort((a, b) => a.time.localeCompare(b.time)),
                true,
              )}
              <Progress tasks={dayTasks} />
              <details className="compact-disclosure">
                <summary>
                  Atividades concluídas (
                  {dayTasks.filter((task) => task.done).length})
                </summary>
                {taskList(
                  dayTasks.filter((task) => task.done),
                  true,
                )}
              </details>
            </Card>
            <details className="compact-disclosure">
              <summary>Avaliações e pausas</summary>
              <Card>
                <h3>Avaliação de Matemática</h3>
                <p>Inclua suas avaliações como atividades no cronograma.</p>
                <br />
                <h3>Descanso também é plano</h3>
                <p>Reserve pausas de 5 a 15 minutos entre blocos de estudo.</p>
              </Card>
            </details>
          </div>
        ) : (
          <div className="week">
            {weekdays.map((day, index) => (
              <section className="week-day content-reveal" key={day}>
                <h3>{day}</h3>
                {taskList(
                  data.tasks.filter((task) => task.day === index),
                  true,
                )}
                <button
                  className="text-link"
                  onClick={() => editTask(null, index)}
                >
                  + Adicionar
                </button>
              </section>
            ))}
          </div>
        )}
      </>
    );
  }

  function menstrual() {
    const next = new Date(`${data.last}T12:00:00`);
    next.setDate(next.getDate() + Number(data.cycle));
    return (
      <>
        <Heading
          title="Conhecer seu ciclo é se acolher."
          subtitle="Acompanhe seus registros e seu próprio ritmo."
        >
          <button
            className="primary"
            onClick={() => setModal({ type: "period" })}
          >
            Registrar menstruação
          </button>
        </Heading>
        <div className="two-col">
          <Card>{calendar()}</Card>
          <div className="stack">
            {sectionTabs("calendar", ["Meu ciclo", "Meus registros"])}
            {tab("calendar", "Meu ciclo") === "Meu ciclo" ? (
              <>
                <Card title="Seu momento">
                  <span className="tag">Fase estimada</span>
                  <h2 style={{ margin: "18px 0" }}>{phase.name}</h2>
                  <p>Dia {phase.day} do ciclo.</p>
                </Card>
                <Card title="Próximo período">
                  <p>Menstruação estimada</p>
                  <h2 style={{ marginTop: 12 }}>
                    {next.toLocaleDateString("pt-BR")}
                  </h2>
                </Card>
              </>
            ) : (
              <Card
                title={`Registro de ${new Date(`${selected}T12:00:00`).toLocaleDateString("pt-BR")}`}
              >
                <p>
                  {data.notes[selected] ||
                    "Como foi seu dia? Registre o que gostaria de lembrar."}
                </p>
                <button
                  className="secondary"
                  style={{ marginTop: 24 }}
                  onClick={() => setModal({ type: "mood" })}
                >
                  Adicionar registro
                </button>
              </Card>
            )}
          </div>
        </div>
      </>
    );
  }

  function recs() {
    const filter = tab("recs", "Todos");
    const items = recommendations.filter(
      (item) => filter === "Todos" || item[0] === filter,
    );
    return (
      <>
        <Heading
          title="Ideias para o seu ritmo."
          subtitle="Escolha o que funciona para você."
        />
        {sectionTabs("recs", [
          "Todos",
          "Estudos",
          "Concentração",
          "Organização",
          "Bem-estar",
        ])}
        <div className="cards-grid">
          {items
            .slice(0, tab("more", "closed") === "open" ? 6 : 3)
            .map((item) => (
              <Card key={item[1]} title={item[1]} className="rec-card">
                <span className="tag">{item[0]}</span>
                <p style={{ marginTop: 20 }}>{item[2]}</p>
                <button
                  className="text-link"
                  onClick={() =>
                    setModal({ type: "info", title: item[1], text: item[3] })
                  }
                >
                  Quero experimentar
                  <ArrowRight />
                </button>
              </Card>
            ))}
        </div>
        {items.length > 3 && tab("more", "closed") !== "open" && (
          <button
            className="secondary more-button"
            onClick={() => chooseTab("more", "open")}
          >
            Ver mais sugestões
          </button>
        )}
      </>
    );
  }

  function makePlan(e) {
    const values = formValues(e);
    const total = Number(values.minutes);
    const blocks = total === 30 ? 2 : total === 60 ? 3 : total === 90 ? 4 : 5;
    const rest = values.energy === "low" ? 10 : 5;
    const study = total - (blocks - 1) * rest;
    const base = Math.floor(study / blocks);
    const steps = [];
    for (let i = 0; i < blocks; i++) {
      steps.push({
        title:
          i === 0
            ? "Retomar o conteúdo"
            : i === blocks - 1
              ? "Revisar e registrar dúvidas"
              : values.goal === "Praticar exercícios"
                ? "Resolver exercícios"
                : "Praticar com suas palavras",
        duration: base + (i === blocks - 1 ? study - base * blocks : 0),
        type: "Prática",
      });
      if (i < blocks - 1)
        steps.push({
          title: "Pausa para descansar",
          duration: rest,
          type: "Descanso",
        });
    }
    setPlan({ ...values, total, steps, applied: false });
    notify("Seu plano está pronto para revisar.");
  }
  function applyPlan() {
    if (!plan || plan.applied) return;
    let start = 15 * 60;
    const tasks = plan.steps.map((item, index) => {
      const task = {
        ...item,
        id: Date.now() + index,
        title:
          item.type === "Descanso"
            ? item.title
            : `${plan.subject} · ${item.title}`,
        time: `${String(Math.floor(start / 60)).padStart(2, "0")}:${String(start % 60).padStart(2, "0")}`,
        day: 1,
        done: false,
      };
      start += item.duration;
      return task;
    });
    setData((current) => ({ ...current, tasks: [...current.tasks, ...tasks] }));
    setPlan((current) => ({ ...current, applied: true }));
    notify("Plano adicionado a partir das 15h. Você pode editar os horários.");
  }
  function ai() {
    const tasks = data.tasks.filter((task) => task.type !== "Descanso");
    const done = tasks.filter((task) => task.done);
    const form = (
      <Card title="Qual é a sua meta de hoje?">
        <form onSubmit={makePlan}>
          <div className="form-grid">
            <Field
              label="Disciplina ou assunto"
              name="subject"
              defaultValue={plan?.subject || ""}
              placeholder="Ex.: Matemática — funções"
              required
              maxLength={100}
            />
            <label>
              Tempo disponível
              <select name="minutes" defaultValue={plan?.minutes || "60"}>
                {[30, 60, 90, 120].map((value) => (
                  <option key={value} value={value}>
                    {value} minutos
                  </option>
                ))}
              </select>
            </label>
            <label>
              Sua disposição
              <select name="energy" defaultValue={plan?.energy || "normal"}>
                <option value="normal">Ritmo equilibrado</option>
                <option value="low">Prefiro ir com calma</option>
                <option value="high">Quero praticar mais</option>
              </select>
            </label>
            <label>
              Seu objetivo
              <select
                name="goal"
                defaultValue={plan?.goal || "Entender um conteúdo"}
              >
                {[
                  "Entender um conteúdo",
                  "Revisar para uma avaliação",
                  "Praticar exercícios",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-actions">
            <button className="primary">Montar meu plano</button>
          </div>
        </form>
      </Card>
    );
    return (
      <>
        <Heading
          title="Seus estudos, com direção."
          subtitle="Transforme suas metas em próximos passos."
        />
        {sectionTabs("ai", ["Meu plano", "Meu progresso"])}
        {tab("ai", "Meu plano") === "Meu plano" ? (
          <div className="single-focus">
            {plan ? (
              <details className="compact-disclosure">
                <summary>Ajustar meu plano</summary>
                {form}
              </details>
            ) : (
              form
            )}
            {plan && (
              <Card
                title="Seu plano para hoje"
                className="ai-plan"
                action={<span className="tag">{plan.total} min</span>}
              >
                <h3>{plan.subject}</h3>
                <p>{plan.goal}</p>
                <ol className="plan-steps">
                  {plan.steps.map((item, index) => (
                    <li key={index}>
                      <div>
                        <strong>{item.title}</strong>
                      </div>
                      <span>{item.duration} min</span>
                    </li>
                  ))}
                </ol>
                <div className="form-actions">
                  <button
                    className="secondary"
                    onClick={() => go("cronograma")}
                  >
                    Ver cronograma
                  </button>
                  <button
                    className="primary"
                    onClick={applyPlan}
                    disabled={plan.applied}
                  >
                    {plan.applied
                      ? "Plano adicionado ✓"
                      : "Adicionar ao cronograma"}
                  </button>
                </div>
              </Card>
            )}
            <p className="prototype-note">
              Prévia demonstrativa: planos por regras locais, sem modelo de IA
              conectado.
            </p>
          </div>
        ) : (
          <>
            <div className="ai-stats">
              <section>
                <span>Atividades concluídas</span>
                <strong>
                  {done.length}
                  <small> / {tasks.length}</small>
                </strong>
              </section>
              <section>
                <span>Tempo concluído</span>
                <strong>
                  {done.reduce(
                    (total, task) => total + Number(task.duration),
                    0,
                  )}
                  <small> min</small>
                </strong>
              </section>
              <section>
                <span>Progresso</span>
                <strong>
                  {tasks.length
                    ? Math.round((done.length / tasks.length) * 100)
                    : 0}
                  <small>%</small>
                </strong>
              </section>
            </div>
            <Card title="Um olhar sobre seu progresso">
              <Progress tasks={tasks} />
              <p style={{ marginTop: 24 }}>
                Cada atividade concluída é um passo. Escolha uma meta possível
                para continuar.
              </p>
            </Card>
            <details className="compact-disclosure">
              <summary>Sobre o acompanhamento por IA</summary>
              <Card>
                <p>
                  Esta versão usa regras locais, sem um modelo de IA conectado.
                  As informações menstruais não determinam sua capacidade de
                  aprender.
                </p>
              </Card>
            </details>
          </>
        )}
      </>
    );
  }

  function profile() {
    const mode = tab("profile", "Dados pessoais");
    return (
      <>
        <Heading
          title="Um espaço que é seu."
          subtitle="Suas informações e preferências."
        />
        {sectionTabs("profile", [
          "Dados pessoais",
          "Meu ciclo",
          "Preferências",
        ])}
        <div className="single-focus">
          <Card title={mode}>
            <form
              key={mode}
              onSubmit={(e) => {
                const values = formValues(e);
                const changed = { ...data, ...values };
                if (Number(changed.duration) > Number(changed.cycle))
                  return notify(
                    "A duração da menstruação deve ser menor que a do ciclo.",
                  );
                update(values);
                notify("Alterações salvas nesta sessão.");
              }}
            >
              {mode === "Dados pessoais" ? (
                <div className="form-grid">
                  <Field
                    label="Nome completo"
                    name="name"
                    defaultValue={data.name}
                    required
                  />
                  <Field
                    label="Idade"
                    name="age"
                    type="number"
                    min="1"
                    max="120"
                    defaultValue={data.age}
                    required
                  />
                  <Field
                    label="E-mail"
                    name="email"
                    type="email"
                    defaultValue={data.email}
                    required
                  />
                  <label>
                    Escolaridade
                    <select name="school" defaultValue={data.school}>
                      {[
                        "Ensino fundamental",
                        "Ensino médio",
                        "Pré-vestibular",
                        "Ensino superior",
                        "Outro",
                      ].map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>
                  </label>
                </div>
              ) : mode === "Meu ciclo" ? (
                <div className="form-grid">
                  <Field
                    label="Última menstruação"
                    name="last"
                    type="date"
                    max={today}
                    defaultValue={data.last}
                    required
                  />
                  <Field
                    label="Duração do ciclo (dias)"
                    name="cycle"
                    type="number"
                    min="15"
                    max="90"
                    defaultValue={data.cycle}
                    required
                  />
                  <Field
                    label="Duração da menstruação (dias)"
                    name="duration"
                    type="number"
                    min="1"
                    max="20"
                    defaultValue={data.duration}
                    required
                  />
                </div>
              ) : (
                <label>
                  Meu objetivo
                  <select name="goal" defaultValue={data.goal}>
                    <option value="both">
                      Estudos e acompanhamento do ciclo
                    </option>
                    <option value="study">Organizar meus estudos</option>
                    <option value="cycle">Acompanhar meu ciclo</option>
                  </select>
                </label>
              )}
              <div className="form-actions">
                <button className="primary">Salvar alterações</button>
              </div>
            </form>
          </Card>
        </div>
      </>
    );
  }

  function settings() {
    return (
      <>
        <Heading
          title="Do seu jeito."
          subtitle="Escolha como viver sua experiência no Arfeni."
        />
        {sectionTabs("settings", ["Lembretes", "Conta e dados"])}
        <div className="single-focus">
          <Card title={tab("settings", "Lembretes")}>
            {tab("settings", "Lembretes") === "Lembretes" ? (
              [
                ["notifications", "Lembretes de estudo"],
                ["breaks", "Lembretes de descanso"],
                ["cycle", "Lembretes do ciclo"],
              ].map(([key, label]) => (
                <div className="settings-row" key={key}>
                  <h3>{label}</h3>
                  <button
                    role="switch"
                    aria-label={label}
                    aria-checked={data.prefs[key]}
                    className={`switch ${data.prefs[key] ? "on" : ""}`}
                    onClick={() =>
                      update({
                        prefs: { ...data.prefs, [key]: !data.prefs[key] },
                      })
                    }
                  />
                </div>
              ))
            ) : (
              <>
                {[
                  ["Senha", "Alterar", () => setModal({ type: "password" })],
                  [
                    "Gerenciar meus dados",
                    "Exportar",
                    () => {
                      const url = URL.createObjectURL(
                        new Blob([JSON.stringify(data, null, 2)], {
                          type: "application/json",
                        }),
                      );
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "arfeni-meus-registros.json";
                      a.click();
                      URL.revokeObjectURL(url);
                    },
                  ],
                  [
                    "Excluir dados da sessão",
                    "Excluir",
                    () => setModal({ type: "delete" }),
                  ],
                ].map(([label, button, action]) => (
                  <div key={label} className="settings-row">
                    <h3>{label}</h3>
                    <button className="secondary" onClick={action}>
                      {button}
                    </button>
                  </div>
                ))}
              </>
            )}
          </Card>
          <details className="compact-disclosure">
            <summary>Privacidade e dados deste protótipo</summary>
            <Card>
              <p>
                Dados ficam apenas nesta sessão do navegador. Login e cadastro
                são demonstrativos. Senhas não são armazenadas.
              </p>
            </Card>
          </details>
        </div>
      </>
    );
  }

  function auth() {
    let content;
    if (page === "login")
      content = (
        <>
          <h1>Que bom ter você aqui.</h1>
          <p>Entre no seu espaço.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              go("inicio");
              notify("Demonstração iniciada.");
            }}
          >
            <Field label="E-mail" name="email" type="email" required />
            <Field label="Senha" name="password" type="password" required />
            <button
              type="button"
              className="text-link"
              onClick={() => setModal({ type: "recover" })}
            >
              Esqueci minha senha
            </button>
            <button className="primary full">Entrar</button>
          </form>
          <button className="secondary full" onClick={() => go("cadastro")}>
            Criar conta
          </button>
          <p className="prototype-note">
            Use informações fictícias. O acesso é demonstrativo.
          </p>
        </>
      );
    else if (page === "questionario") {
      const fields = [
        ["Primeiro dia da última menstruação", "last", "date"],
        ["Duração do ciclo (dias)", "cycle", "number"],
        ["Duração da menstruação (dias)", "duration", "number"],
      ];
      const [label, name, type] = fields[step];
      content = (
        <>
          <div className="eyebrow">Seu ciclo · Etapa {step + 1} de 3</div>
          <div className="stepbar">
            <i style={{ width: `${((step + 1) / 3) * 100}%` }} />
          </div>
          <h1>Vamos conhecer seu ciclo?</h1>
          <p>Você poderá alterar essas informações depois.</p>
          <form
            key={step}
            onSubmit={(e) => {
              const values = formValues(e);
              if (
                name === "duration" &&
                Number(values.duration) > Number(data.cycle)
              )
                return notify("A duração deve ser menor que a do ciclo.");
              update(values);
              if (step < 2) setStep((value) => value + 1);
              else go("cadastro");
            }}
          >
            <Field
              label={label}
              name={name}
              type={type}
              defaultValue={data[name]}
              min={type === "number" ? (name === "cycle" ? 15 : 1) : undefined}
              max={type === "date" ? today : name === "cycle" ? 90 : 20}
              required
            />
            <button className="primary full">
              Continuar
              <ArrowRight />
            </button>
          </form>
          <button className="secondary full" onClick={() => go("cadastro")}>
            Prefiro responder depois
          </button>
        </>
      );
    } else if (page === "cadastro")
      content = (
        <>
          <h1>Vamos nos conhecer.</h1>
          <p>Crie seu perfil demonstrativo.</p>
          <form
            onSubmit={(e) => {
              const values = formValues(e);
              delete values.password;
              update(values);
              go("personalizacao");
            }}
          >
            <Field label="Nome completo" name="name" required />
            <div className="form-grid">
              <Field
                label="Idade"
                name="age"
                type="number"
                min="1"
                max="120"
                required
              />
              <label>
                Escolaridade
                <select name="school">
                  {[
                    "Ensino médio",
                    "Pré-vestibular",
                    "Ensino superior",
                    "Outro",
                  ].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
            </div>
            <Field label="E-mail" name="email" type="email" required />
            <Field
              label="Crie sua senha"
              name="password"
              type="password"
              required
            />
            <p className="prototype-note">
              Use dados fictícios. A senha não é armazenada.
            </p>
            <button className="primary full">Criar minha conta</button>
          </form>
        </>
      );
    else if (page === "personalizacao")
      content = (
        <>
          <h1>O que faz sentido para você?</h1>
          <p>Escolha seu principal objetivo.</p>
          {[
            ["cycle", "Conhecer meu ciclo"],
            ["study", "Organizar meus estudos"],
            ["both", "Os dois, em sintonia"],
          ].map(([value, label]) => (
            <button
              className={`goal ${data.goal === value ? "selected" : ""}`}
              aria-pressed={data.goal === value}
              key={value}
              onClick={() => update({ goal: value })}
            >
              <span className="iconbox">
                <Sparkles />
              </span>
              <strong>{label}</strong>
            </button>
          ))}
          <button className="primary full" onClick={() => go("inicio")}>
            Ir para meu espaço
            <ArrowRight />
          </button>
        </>
      );
    else
      content = (
        <>
          <div className="eyebrow">Bem-vinda ao seu novo ritmo</div>
          <h1>Estudos em sintonia com você.</h1>
          <p>Organize seus estudos, conheça seu ciclo e acolha seu ritmo.</p>
          <button
            className="primary full"
            onClick={() => {
              setStep(0);
              go("questionario");
            }}
          >
            Começar
            <ArrowRight />
          </button>
          <button className="secondary full" onClick={() => go("login")}>
            Já tenho uma conta
          </button>
          <div className="auth-footer">
            {link("Explorar a demonstração", "inicio")}
          </div>
        </>
      );
    return (
      <div className="auth">
        <section className="auth-art">
          <img src="assets/logo.png" alt="Logo original do Arfeni" />
          <h2>
            Floresça no
            <br />
            seu próprio tempo.
          </h2>
          <p>
            Uma rotina de estudos mais leve começa com um olhar de carinho para
            você.
          </p>
        </section>
        <section className="auth-form">
          <div className="auth-inner">
            {page !== "boas-vindas" && (
              <button
                className="back"
                onClick={() => {
                  if (page === "questionario" && step > 0)
                    setStep((value) => value - 1);
                  else go("boas-vindas");
                }}
              >
                ← Voltar
              </button>
            )}
            {content}
          </div>
        </section>
      </div>
    );
  }

  function modalContent() {
    const close = () => setModal(null);
    if (modal.type === "task") {
      const task = modal.task || {
        title: "",
        time: "09:00",
        duration: 45,
        day: modal.day,
        type: "Revisão",
      };
      return (
        <Modal
          title={modal.task ? "Editar atividade" : "Uma nova atividade"}
          onClose={close}
        >
          <form
            onSubmit={(e) => {
              const values = formValues(e);
              const changed = {
                ...values,
                duration: Number(values.duration),
                day: Number(values.day),
              };
              setData((current) => ({
                ...current,
                tasks: modal.task
                  ? current.tasks.map((item) =>
                      item.id === task.id ? { ...item, ...changed } : item,
                    )
                  : [
                      ...current.tasks,
                      { ...changed, id: Date.now(), done: false },
                    ],
              }));
              close();
              notify("Atividade salva.");
            }}
          >
            <Field
              label="Disciplina ou atividade"
              name="title"
              defaultValue={task.title}
              required
            />
            <div className="form-grid">
              <Field
                label="Horário"
                name="time"
                type="time"
                defaultValue={task.time}
                required
              />
              <Field
                label="Duração (minutos)"
                name="duration"
                type="number"
                min="1"
                max="480"
                defaultValue={task.duration}
                required
              />
            </div>
            <label>
              Dia
              <select name="day" defaultValue={task.day}>
                {weekdays.map((day, index) => (
                  <option key={day} value={index}>
                    {day}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tipo
              <select name="type" defaultValue={task.type}>
                {[
                  "Revisão",
                  "Leitura ativa",
                  "Prática",
                  "Exercícios",
                  "Descanso",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <div className="form-actions">
              {modal.task && (
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    setData((current) => ({
                      ...current,
                      tasks: current.tasks.filter(
                        (item) => item.id !== task.id,
                      ),
                    }));
                    close();
                    notify("Atividade excluída.");
                  }}
                >
                  Excluir
                </button>
              )}
              <button type="button" className="secondary" onClick={close}>
                Cancelar
              </button>
              <button className="primary">Salvar</button>
            </div>
          </form>
        </Modal>
      );
    }
    if (modal.type === "mood")
      return (
        <Modal title="Um momento para você" onClose={close}>
          <form
            onSubmit={(e) => {
              const values = formValues(e);
              update({
                mood: values.mood,
                notes: { ...data.notes, [selected]: values.note },
              });
              close();
              notify("Seu registro foi salvo.");
            }}
          >
            <label>
              Seu sentimento
              <select name="mood" defaultValue={data.mood || "Bem"}>
                {["Bem", "Animada", "Neutra", "Cansada", "Triste"].map(
                  (value) => (
                    <option key={value}>{value}</option>
                  ),
                )}
              </select>
            </label>
            <label>
              Quer contar um pouco mais?
              <textarea
                name="note"
                defaultValue={data.notes[selected] || ""}
                placeholder="O que gostaria de lembrar?"
              />
            </label>
            <div className="form-actions">
              <button type="button" className="secondary" onClick={close}>
                Cancelar
              </button>
              <button className="primary">Salvar registro</button>
            </div>
          </form>
        </Modal>
      );
    if (modal.type === "period")
      return (
        <Modal title="Registrar menstruação" onClose={close}>
          <form
            onSubmit={(e) => {
              update(formValues(e));
              close();
              notify("Registro atualizado.");
            }}
          >
            <Field
              label="Primeiro dia"
              name="last"
              type="date"
              max={today}
              defaultValue={data.last}
              required
            />
            <div className="form-actions">
              <button className="primary">Salvar</button>
            </div>
          </form>
        </Modal>
      );
    if (modal.type === "password")
      return (
        <Modal title="Alterar senha" onClose={close}>
          <form
            onSubmit={(e) => {
              const values = formValues(e);
              if (values.password !== values.confirm)
                return notify("As senhas precisam ser iguais.");
              close();
              notify("Alteração demonstrada. Nenhuma senha foi armazenada.");
            }}
          >
            <Field label="Senha atual" name="old" type="password" required />
            <Field
              label="Nova senha"
              name="password"
              type="password"
              required
            />
            <Field
              label="Confirme a nova senha"
              name="confirm"
              type="password"
              required
            />
            <div className="form-actions">
              <button className="primary">Alterar</button>
            </div>
          </form>
        </Modal>
      );
    if (modal.type === "recover")
      return (
        <Modal title="Recuperar acesso" onClose={close}>
          <p>Na versão completa, você receberia um link por e-mail.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              close();
              notify("Fluxo demonstrado. Nenhum e-mail foi enviado.");
            }}
          >
            <Field label="E-mail" name="email" type="email" required />
            <div className="form-actions">
              <button className="primary">Solicitar recuperação</button>
            </div>
          </form>
        </Modal>
      );
    if (modal.type === "delete")
      return (
        <Modal title="Excluir seus dados?" onClose={close}>
          <p>
            As alterações da sessão serão apagadas e a demonstração voltará aos
            dados fictícios iniciais.
          </p>
          <div className="form-actions">
            <button className="secondary" onClick={close}>
              Cancelar
            </button>
            <button
              className="primary"
              onClick={() => {
                setData(structuredClone(initialData));
                setPlan(null);
                setTabs({});
                close();
                go("boas-vindas");
                notify("Dados da sessão reiniciados.");
              }}
            >
              Excluir dados
            </button>
          </div>
        </Modal>
      );
    return (
      <Modal title={modal.title || "Seus lembretes"} onClose={close}>
        <p>
          {modal.text ||
            "Confira suas atividades de hoje e lembre-se de reservar um tempo para descansar."}
        </p>
        <div className="form-actions">
          <button className="secondary" onClick={close}>
            Fechar
          </button>
        </div>
      </Modal>
    );
  }

  const pages = {
    inicio: home,
    cronograma: schedule,
    calendario: menstrual,
    recomendacoes: recs,
    ia: ai,
    perfil: profile,
    configuracoes: settings,
  };
  return (
    <>
      {title ? (
        <>
          <aside className="side">
            <div className="brand">
              <div className="brand-icon">
                <img src="assets/logo.png" alt="Flor-abelha Arfeni" />
              </div>
              <span className="serif">Arfeni</span>
            </div>
            <div className="tiny navlabel">Seu espaço</div>
            <nav className="nav">
              {navigation.map(([key, label, Icon]) => (
                <button
                  key={key}
                  className={page === key ? "active" : ""}
                  aria-current={page === key ? "page" : undefined}
                  onClick={() => go(key)}
                >
                  <Icon />
                  {label}
                </button>
              ))}
            </nav>
            <div className="side-bottom">
              <div className="side-note">
                <Leaf />
                No seu tempo, sempre.
              </div>
              <nav className="nav">
                <button
                  onClick={() => {
                    setRunning(false);
                    go("boas-vindas");
                  }}
                >
                  <LogOut />
                  Sair
                </button>
              </nav>
            </div>
          </aside>
          <div className="shell">
            <header className="topbar">
              <span className="breadcrumb">Meu espaço / {title}</span>
              <div className="top-right">
                <span className="date">
                  {new Date().toLocaleDateString("pt-BR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
                <button
                  className="bell"
                  aria-label="Notificações"
                  onClick={() => setModal({ type: "info" })}
                >
                  <Bell />
                </button>
                <button className="user" onClick={() => go("perfil")}>
                  <span className="avatar">{data.name[0]}</span>
                  <div>
                    {data.name.split(" ")[0]}
                    <small>Meu perfil</small>
                  </div>
                </button>
              </div>
            </header>
            <main key={page}>
              {pages[page]()}
              <div className="footnote">
                <span>Arfeni · Um passo de cada vez, no seu ritmo.</span>
                <span>
                  <LockKeyhole size={13} /> Seu espaço de cuidado e organização
                </span>
              </div>
            </main>
          </div>
        </>
      ) : (
        auth()
      )}
      {modal && modalContent()}
      {toast && (
        <div id="toast" role="status" style={{ display: "block" }}>
          {toast}
        </div>
      )}
    </>
  );
}
