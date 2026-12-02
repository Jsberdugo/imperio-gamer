import React from 'react';
import { Link } from 'react-router-dom';

export const NavbarLogo: React.FC = () => {
  return (
    <Link to="/" className="flex items-center gap-3 group text-left shrink-0" title="Ir a Inicio">
      <img
        src="https://imagedelivery.net/mdYNjHMfu0qYk6YLCukv2Q/85916d89-a3bb-4d63-754b-c54c16b45b00/public"
        alt="Gamer Vault"
        className="h-12 sm:h-14 w-auto group-hover:scale-105 transition-transform"
      />
    </Link>
  );
};
