export default function Field({ label, as: Tag = 'input', children, ...props }) {
  return (
    <label className="block">
      <span className="font-semibold">{label}</span>
      <Tag
        required
        className="mt-1 w-full rounded-lg border border-forest/30 bg-white px-3 py-2"
        {...props}
      >
        {children}
      </Tag>
    </label>
  );
}