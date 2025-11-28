"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase/supabase";
import ReservationForm from "@/app/components/reservationform";
import { useParams, useRouter } from "next/navigation";

// Type venant de Supabase
interface ChambreDB {
  id: string;
  Nom: string;
  Prix: number;
  Ville: string;
  Img: string;
  NbLit: number;
  Wifi: boolean;
  Annulation?: string;
  Taille?: string;
}

// Type pour ReservationForm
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

export default function ReservationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.id as string;

  const [room, setRoom] = useState<ChambreForm | null>(null);

  useEffect(() => {
    async function loadRoom() {
      const { data, error } = await supabase
        .from("Chambre")
        .select("id, Nom, Prix, Ville, Img, NbLit, Wifi, Annulation, Taille")
        .eq("id", roomId)
        .single();

      if (error || !data) {
        console.error("Erreur chargement chambre :", error);
        return;
      }

      // Adaptation au format attendu
      setRoom({
        id: data.id,
        nom: data.Nom,
        nb_lits: data.NbLit,
        prix: data.Prix,
        img_url: data.Img,
        ville: data.Ville,
        taille: data.Taille ?? "",
        annulation: data.Annulation ?? "",
      });
    }

    loadRoom();
  }, [roomId]);

  if (!room) return <p>Chargement...</p>;

  return (
    <div className="reservation-section">

      <div className="reservation-item">

        {/* IMAGE */}
        <img
          src={room.img_url}
          alt={room.nom}
          className="reservation-img"
        />

        {/* INFOS */}
        <div className="reservation-info">
          <div className="reservation-info-block">
            <strong>Nom de la chambre :</strong>
            <p>{room.nom}</p>
          </div>

          <div className="reservation-info-block">
            <strong>Nombre de lits :</strong>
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
    </div>
  );
}
