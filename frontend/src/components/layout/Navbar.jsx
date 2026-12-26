import { useState } from 'react';
import { Link } from 'react-router';
import { Menu, X } from 'lucide-react';
import Logo from '../ui/Logo.jsx';
import Button from '../ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function Navbar() {
  const [open, setOpen] = useState(false);
    const { user } = useAuth();
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-10 border-b border-mint bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-5 py-3">
        <Logo />
        <button
          className="p-2 md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
        <div
          className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-4 pt-4 md:flex md:w-auto md:flex-row md:items-center md:pt-0`}
        >
          <a href="/#how" onClick={close}>How it works</a>
          <a href="/#features" onClick={close}>Features</a>
                    {user ? (
            <Link to={`/${user.role}`} onClick={close}>Dashboard</Link>
          ) : (
            <>
              <Link to="/login" onClick={close}>Log in</Link>
              <span onClick={close}><Button to="/register">Sign up</Button></span>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}