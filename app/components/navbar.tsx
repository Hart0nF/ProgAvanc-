"use client";

import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="navbar">
      <a href="/chambre" className={pathname === "/chambre" ? "active-link" : ""}>
        Chambres
      </a>

      <a href="/reservations" className={pathname === "/reservations" ? "active-link" : ""}>
        Réservations
      </a>

      <a href="/clients" className={pathname === "/clients" ? "active-link" : ""}>
        Clients
      </a>

      <a href="/administration" className={pathname === "/administration" ? "active-link" : ""}>
        Administration
      </a>
    </nav>
  );
}
