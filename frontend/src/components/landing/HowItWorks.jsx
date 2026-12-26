const steps = [
  ['Post', 'A donor lists the food, quantity and pickup deadline.'],
  ['Claim', 'A verified NGO nearby reserves the donation.'],
  ['Collect', 'A QR code confirms the right NGO picked it up.'],
  ['Complete', 'The NGO confirms the food was handed over.'],
];

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 bg-forest py-16 text-white">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className="text-3xl font-bold">How it works</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, text], index) => (
            <li key={title} className="border-t border-white/40 pt-4">
              <h3 className="text-xl font-semibold">{index + 1}. {title}</h3>
              <p className="mt-2 text-white/85">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}