import Button from '../components/ui/Button.jsx';

export default function ComingSoonPage({ title }) {
  return (
    <section className="mx-auto max-w-xl px-5 py-24">
      <h1 className="text-4xl font-bold">{title}</h1>
      <p className="mt-3 mb-6">This page isn’t ready yet.</p>
      <Button to="/">Back to home</Button>
    </section>
  );
}