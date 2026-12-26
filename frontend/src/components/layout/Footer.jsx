import Logo from '../ui/Logo.jsx';

export default function Footer() {
  return (
    <footer className="border-t border-mint">
      <div className="mx-auto max-w-6xl px-5 py-10">
        <Logo />
        <p className="mt-3 max-w-md text-sm">
          Connecting surplus food with NGOs. Donors and collectors are responsible
          for checking that food is safe to share.
        </p>
      </div>
    </footer>
  );
}