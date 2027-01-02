export default function Field({
  label,
  hint,
  error,
  required,
  as = "input",
  options,
  icon: Icon,
  placeholder,
  className = "",
  ...props
}) {
  let control;
  if (options) {
    control = (
      <select className="select" required={required} {...props}>
        <option value="">{placeholder || "Choose an option"}</option>
        {options.map((opt) => {
          const val = typeof opt === "string" ? opt : opt.value;
          const text = typeof opt === "string" ? opt : opt.label;
          return (
            <option key={val} value={val}>
              {text}
            </option>
          );
        })}
      </select>
    );
  } else if (as === "textarea") {
    control = <textarea className="textarea" placeholder={placeholder} required={required} {...props} />;
  } else if (Icon) {
    control = (
      <div className="input-icon-wrap">
        <Icon size={16} />
        <input className="input" placeholder={placeholder} required={required} {...props} />
      </div>
    );
  } else {
    control = <input className="input" placeholder={placeholder} required={required} {...props} />;
  }

  return (
    <label className={`field ${className}`.trim()}>
      {label && (
        <span className="field-label">
          {label}
          {required && <span className="field-req">*</span>}
        </span>
      )}
      {control}
      {error && (
        <span className="field-hint" role="alert" style={{ color: "var(--status-danger-fg)" }}>
          {error}
        </span>
      )}
      {!error && hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}
