import { useEffect, useRef } from "react";
import { Check, BookOpen, Coffee, Pencil, X } from "lucide-react";

export function Tabs({ options, value, onChange }) {
  return (
    <div className="section-tabs" role="tablist" aria-label="Seções da página">
      {options.map((option, index) => (
        <button
          key={option}
          role="tab"
          aria-selected={value === option}
          className={value === option ? "selected" : ""}
          onClick={() => onChange(option)}
          onKeyDown={(e) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
              return;
            e.preventDefault();
            const next =
              e.key === "Home"
                ? 0
                : e.key === "End"
                  ? options.length - 1
                  : (index +
                      (e.key === "ArrowRight" ? 1 : -1) +
                      options.length) %
                    options.length;
            onChange(options[next]);
            e.currentTarget.parentElement.children[next].focus();
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
export function Heading({ title, subtitle, children }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
export function Card({ title, action, children, className = "" }) {
  return (
    <section className={`card content-reveal ${className}`}>
      {title && (
        <div className="card-title">
          <h2>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export function Field({ label, name, defaultValue, type = "text", ...props }) {
  return (
    <label>
      {label}
      <input name={name} type={type} defaultValue={defaultValue} {...props} />
    </label>
  );
}
export function Task({ task, onToggle, onEdit }) {
  const Icon = task.type === "Descanso" ? Coffee : BookOpen;
  return (
    <div className={`task ${task.done ? "finished" : ""}`}>
      <span className="time">{task.time}</span>
      <button
        className={`check ${task.done ? "done" : ""}`}
        onClick={() => onToggle(task.id)}
        aria-label={`${task.done ? "Reabrir" : "Concluir"} ${task.title}`}
      >
        {task.done && <Check />}
      </button>
      <span className="iconbox">
        <Icon />
      </span>
      <div className="details">
        <strong>{task.title}</strong>
        <small>
          {task.duration} min · {task.type}
        </small>
      </div>
      {onEdit && (
        <button
          onClick={() => onEdit(task)}
          aria-label={`Editar ${task.title}`}
        >
          <Pencil />
        </button>
      )}
    </div>
  );
}
export function Progress({ tasks }) {
  const done = tasks.filter((task) => task.done).length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  return (
    <>
      <div className="mini-info">
        <span>
          {done} de {tasks.length} atividades concluídas
        </span>
        <span>{percent}%</span>
      </div>
      <div
        className="progress-line"
        role="progressbar"
        aria-label="Atividades concluídas"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <i style={{ width: `${percent}%` }} />
      </div>
    </>
  );
}
export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="card-title">
        <h2>{title}</h2>
        <button onClick={onClose} aria-label="Fechar">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function MoodPicker({ value, onChange }) {
  return (
    <div className="moods">
      {[
        ["−", "Triste"],
        ["☾", "Cansada"],
        ["·", "Neutra"],
        ["☺", "Bem"],
        ["✧", "Animada"],
      ].map(([symbol, label]) => (
        <button
          key={label}
          className={`mood ${value === label ? "selected" : ""}`}
          aria-pressed={value === label}
          onClick={() => onChange(label)}
        >
          {symbol}
          <small>{label}</small>
        </button>
      ))}
    </div>
  );
}
