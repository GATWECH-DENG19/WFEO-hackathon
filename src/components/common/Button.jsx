const base =
  "btn inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-semibold transition-colors min-h-[48px]";

const variants = {
  primary: "bg-primary hover:opacity-90",
  secondary: "btn-secondary bg-surface text-app border border-app hover:bg-teal-50",
  ghost: "text-app hover:bg-teal-50",
};

export default function Button({
  as: Tag = "button",
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  const extra = Tag === "button" ? { type: props.type ?? "button" } : {};
  return (
    <Tag className={`${base} ${variants[variant]} ${className}`} {...extra} {...props}>
      {children}
    </Tag>
  );
}