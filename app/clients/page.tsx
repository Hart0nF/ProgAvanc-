"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase/supabase";
import { getBadgeUrl } from "../lib/supabase/badges";
import { useRouter } from "next/navigation";

// ---- TYPES ----
interface Reservation {
  chambre: string;
  date: string;
}

interface ClientData {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  creation: string;
}

export default function ClientsPage() {
  const router = useRouter();

  const [clients, setClients] = useState<ClientData[]>([]);
  const [reservations, setReservations] = useState<Record<string, Reservation[]>>({});
  const [index, setIndex] = useState(0);

  // ✅ Charger les clients
  useEffect(() => {
    async function loadClients() {
      const { data, error } = await supabase
        .from("Client")
        .select(`
          id,
          created_at,
          personne:personne_id (
            Prenom,
            Nom,
            Email,
            Telephone
          )
        `);

      if (error) {
        console.error("Erreur clients:", error);
        return;
      }

      const adapt = data.map((c: any) => ({
        id: c.id,
        prenom: c.personne?.Prenom ?? "",
        nom: c.personne?.Nom ?? "",
        email: c.personne?.Email ?? "",
        telephone: c.personne?.Telephone ?? "",
        creation: c.created_at.split("T")[0],
      }));

      setClients(adapt);
    }

    loadClients();
  }, []);

  // ✅ Charger les réservations du client sélectionné
  useEffect(() => {
    async function loadReservations() {
      if (clients.length === 0) return;

      const clientId = clients[index].id;

      const { data, error } = await supabase
        .from("Reservation")
        .select(`
          id,
          created_at,
          lignes:LigneReservation (
            Checkin,
            chambre:chambre_id (Nom)
          )
        `)
        .eq("client_id", clientId);

      if (error) {
        console.error("Erreur reservations:", error);
        return;
      }

      const adapt = data.flatMap((r: any) =>
        r.lignes.map((l: any) => ({
          chambre: l.chambre?.Nom ?? "Inconnue",
          date: l.Checkin ?? r.created_at.split("T")[0],
        }))
      );

      setReservations(prev => ({ ...prev, [clientId]: adapt }));
    }

    loadReservations();
  }, [clients, index]);

  // ✅ Si aucun client n'est chargé, on affiche juste "Chargement"
  if (clients.length === 0) {
    return (
      <div className="client-container">
        <p>Chargement...</p>
      </div>
    );
  }

  // ✅ Client affiché
  const c = clients[index];
  const res = reservations[c.id] || [];

  // ✅ Sélection du badge
  const nbReservations = res.length;
  let badgeName = "badge1.png";
  if (nbReservations === 2) badgeName = "badge2.png";
  if (nbReservations >= 3) badgeName = "badge3.png";
  const badgeUrl = getBadgeUrl(badgeName);

  return (
    <div className="client-container">

      {/* LEFT */}
      <div className="client-Gauche">
        <p className="ID"><strong>ID :</strong> {c.id}</p>
        <p><strong>Prénom :</strong> {c.prenom}</p>
        <p><strong>Nom :</strong> {c.nom}</p>
        <p className="email"><strong>Email :</strong> {c.email}</p>
        <p className="telephone"><strong>Téléphone :</strong> {c.telephone}</p>
        <p className="creation"><strong>Création :</strong> {c.creation}</p>
      </div>

      {/* RIGHT */}
      <div className="client-Droite">
        <div className="client-buttons">
          <button onClick={() => setIndex(index === 0 ? clients.length - 1 : index - 1)}>
            Précédent
          </button>

          <button onClick={() => setIndex(index === clients.length - 1 ? 0 : index + 1)}>
            Suivant
          </button>
        </div>

        <ul>
          {res.slice(0, 3).map((r, i) => (
            <li key={i}>{r.chambre} — {r.date}</li>
          ))}
        </ul>

        <div className="fidelite">
          <h3>Programme fidélité</h3>
          <img src={badgeUrl} className="badge" />
        </div>

        {/* ✅ BOUTON MODIFIER */}
        <button
          className="modifier"
          onClick={() => router.push(`/clients/${c.id}/edit`)}
        >
          Modifier
        </button>
      </div>
    </div>
  );
}
