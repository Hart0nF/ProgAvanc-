"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase/supabase";
import ReservationForm from "../components/reservationform";

// ────────────────────────────────────────────
// Type EXACT venant de Supabase (table Chambre)
// ────────────────────────────────────────────
interface ChambreDB {
  id: string;
  Nom: string;
  Prix: number;
  Ville: string;
  Img: string;
  NbLit: number;
  Wifi: boolean;
  Annulation?: string;
  Active?: boolean;
  Taille?: string;
}

// ────────────────────────────────────────────
// Type que ReservationForm attend
// ────────────────────────────────────────────
interface ChambreForm {
  id: string;
  nom: string;
  nb_lits: number;
  prix: number;
  img_url: string;
  ville: string;
  taille: string;
  annulation: string;
}

export default function ReservationsPage() {
  const [chambres, setChambres] = useState<ChambreDB[]>([]);
  const [ordreTri, setOrdreTri] = useState<"asc" | "desc">("asc");
  const [villeFiltre, setVilleFiltre] = useState<"all" | "Paris">("all");

  // ────────────────────────────────────────────
  // CHARGER LES CHAMBRES DEPUIS SUPABASE
  // ────────────────────────────────────────────
useEffect(() => {
  async function loadRooms() {
    const { data, error } = await supabase
      .from("Chambre")
      .select("id, Nom, Prix, Ville, Img, NbLit, Wifi, Annulation, Active, Taille")
      .eq("Active", true);

    console.log("RAW Supabase data:", data);
    console.log("Erreur Supabase:", error);

    if (error) {
      console.error("Erreur chargement chambres:", error);
      return;
    }

    setChambres((data || []) as ChambreDB[]);

    console.log("Chambres state:", data);
  }

  loadRooms();
}, []);

  // ────────────────────────────────────────────
  // FILTRE + TRI
  // ────────────────────────────────────────────
  let liste = [...chambres];

  if (villeFiltre !== "all") {
    liste = liste.filter((room) => room.Ville === villeFiltre);
  }

  liste.sort((a, b) =>
    ordreTri === "asc" ? a.Prix - b.Prix : b.Prix - a.Prix
  );

  // ────────────────────────────────────────────
  // ADAPTATION POUR ReservationForm
  // ────────────────────────────────────────────
  const listeAdaptée: ChambreForm[] = liste.map((c) => ({
    id: c.id,
    nom: c.Nom,
    nb_lits: c.NbLit,
    prix: c.Prix,
    img_url: c.Img,
    ville: c.Ville,
    taille: c.Taille ?? "",
    annulation: c.Annulation ?? "",
  }));

  // ────────────────────────────────────────────
  // RENDU
  // ────────────────────────────────────────────
  return (
    <div className="reservation-section">
      <div className="reservation-controls">
        <button
          onClick={() =>
            setOrdreTri(ordreTri === "asc" ? "desc" : "asc")
          }
        >
          Trier par prix ({ordreTri === "asc" ? "desc" : "asc"})
        </button>

        <button
          onClick={() =>
            setVilleFiltre(villeFiltre === "all" ? "Paris" : "all")
          }
        >
          {villeFiltre === "all" ? "Chambres à Paris" : "Toutes les chambres"}
        </button>
      </div>

      <div className="reservation-liste">
        {listeAdaptée.map((room) => (
          <div key={room.id} className="reservation-item">

            {/* IMAGE DE LA CHAMBRE */}
            <img
              src={room.img_url}
              alt={room.nom}
              className="reservation-img"
            />

            <div className="reservation-info">
              <div className="reservation-info-block">
                <strong>Nom de la chambre :</strong>
                <p>{room.nom}</p>
              </div>

              <div className="reservation-info-block">
                <strong>Nombre de lit :</strong>
                <p>{room.nb_lits}</p>
              </div>

              <div className="reservation-info-block">
                <strong>Prix :</strong>
                <p>{room.prix}$</p>
              </div>

              <div className="reservation-info-block">
                <strong>Taille :</strong>
                <p>{room.taille}m²</p>
              </div>

              <div className="reservation-info-block">
                <strong>Ville :</strong>
                <p>{room.ville}</p>
              </div>

              <div className="reservation-info-block">
                <strong>Annulation :</strong>
                <p>{room.annulation}</p>
              </div>
            </div>


            {/* FORMULAIRE */}
            <ReservationForm room={room} />
          </div>
        ))}
      </div>
    </div>
  );
}
