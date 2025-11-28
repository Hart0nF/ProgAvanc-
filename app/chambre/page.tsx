"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase/supabase";
import { useRouter } from "next/navigation";

interface Chambre {
  id: string;
  Nom: string;
  Prix: number;
  Taille: string;
  Ville: string;
  Annulation: string;
  Wifi: boolean;
  Img: string;
  NbLit: number;
}

export default function RoomsPage() {
  const [chambres, setChambres] = useState<Chambre[]>([]);
  const router = useRouter();

  useEffect(() => {
    async function loadRooms() {
      const { data, error } = await supabase
        .from("Chambre")
        .select("*");

      if (error) {
        console.error("Erreur chargement chambres:", error);
        return;
      }

      setChambres(data as Chambre[]);
    }

    loadRooms();
  }, []);

  if (chambres.length === 0) return <p>Chargement...</p>;

  return (
    <div className="rooms">
      {chambres.map((c) => (
        <div
          key={c.id}
          className="room-card"
          onClick={() => router.push(`/reservations/${c.id}`)}
          style={{
            cursor: "pointer",
            transition: "transform 0.2s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          <div className="room-img">
            <img src={c.Img} alt={c.Nom} />
          </div>
          <div className="room-info">
            {/* Rangée 1 - Labels */}
            <p className="label"><strong>Nom : </strong></p>
            <p className="label"><strong>Prix :</strong></p>
            <p className="label"><strong>Ville :</strong></p>

            {/* Rangée 2 - Valeurs */}
            <p className="value">{c.Nom}</p>
            <p className="value">{c.Prix}$ / nuit</p>
            <p className="value">{c.Ville}</p>

            {/* Rangée 3 - Labels */}
            <p className="label"><strong>Lits :</strong></p>
            <p className="label"><strong>Annulation :</strong></p>
            <p className="label"><strong>Wifi :</strong></p>

            {/* Rangée 4 - Valeurs */}
            <p className="value">{c.NbLit}</p>
            <p className="value">{c.Annulation}</p>
            <p className="value">{c.Wifi ? "Oui" : "Non"}</p>
          </div>

        </div>
      ))}
    </div>
  );
}
