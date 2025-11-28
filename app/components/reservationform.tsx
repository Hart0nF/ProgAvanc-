"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase/supabase";

interface Chambre {
  id: string;
  nom: string;
  nb_lits: number;
  prix: number;
  img_url: string;
  ville: string;
  taille: string;
  annulation: string;
}

interface ReservationFormProps {
  room: Chambre;
}

interface BookedRange {
  Checkin: string;   // "YYYY-MM-DD"
  Checkout: string;  // "YYYY-MM-DD"
}

export default function ReservationForm({ room }: ReservationFormProps) {
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    date_debut: "",
    date_fin: "",
  });

  const [bookedRanges, setBookedRanges] = useState<BookedRange[]>([]);
  const [prixTotal, setPrixTotal] = useState<number>(0);

  const [prixFinal, setPrixFinal] = useState<number>(0);

  // ---------- Aujourd’hui en YYYY-MM-DD ----------
  const todayISO = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

  // ---------- Charger les réservations existantes de cette chambre ----------
  useEffect(() => {
    async function loadBookedDates() {
      const { data, error } = await supabase
        .from("LigneReservation")
        .select("Checkin, Checkout")
        .eq("chambre_id", room.id);

      if (error) {
        console.error("Erreur chargement dates réservées:", error);
        return;
      }

      setBookedRanges((data as BookedRange[]) || []);
    }

    loadBookedDates();
  }, [room.id]);

  // ---------- Vérifier si une période chevauche une réservation existante ----------
  function chevaucheReservation(start: string, end: string): boolean {
    if (!start || !end) return false;

    return bookedRanges.some((r) => {
      // Deux intervalles [start, end] et [r.Checkin, r.Checkout] se chevauchent si :
      // start < r.Checkout ET end > r.Checkin
      return start < r.Checkout && end > r.Checkin;
    });
  }

  // ---------- Calcul du prix total ----------
  function calculerPrixTotal(start: string, end: string) {
    if (!start || !end) {
      setPrixTotal(0);
      setPrixFinal(0);
      return;
    }

    const d1 = new Date(start);
    const d2 = new Date(end);
    const diffTime = d2.getTime() - d1.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);

    if (diffDays <= 0) {
      setPrixTotal(0);
      setPrixFinal(0);
      return;
    }

    const total = diffDays * room.prix;
    setPrixTotal(total);
    setPrixFinal(total);

    if (diffDays <= 0) {
      setPrixTotal(0);
      return;
    }

    setPrixTotal(diffDays * room.prix);
  }

  // ---------- Gestion des changements pour TOUS les inputs ----------
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setForm((prev) => {
      const newForm = { ...prev, [name]: value };

      // --- Vérification de chevauchement des dates ---
      if (name === "date_debut" || name === "date_fin") {
        const start = name === "date_debut" ? value : newForm.date_debut;
        const end = name === "date_fin" ? value : newForm.date_fin;

        if (start && end) {
          if (chevaucheReservation(start, end)) {
            alert("Cette chambre est déjà réservée sur cette période. Choisissez d'autres dates.");
            
            // ✅ On annule uniquement la date modifiée
            return {
              ...prev,
              [name]: "",
            };
          } else {
            calculerPrixTotal(start, end);
          }
        } else {
          calculerPrixTotal(newForm.date_debut, newForm.date_fin);
        }
      }

      return newForm;
    });
  };

  // ---------- Envoi du formulaire ----------
  async function submitReservation(e: React.FormEvent) {
    e.preventDefault();

    if (!form.nom || !form.prenom || !form.email || !form.date_debut || !form.date_fin) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    // Vérif de cohérence des dates (au cas où)
    if (new Date(form.date_fin) <= new Date(form.date_debut)) {
      alert("La date de fin doit être après la date de début.");
      return;
    }

    // Sécurité serveur : on revérifie qu'il n'y a pas de conflit
    if (chevaucheReservation(form.date_debut, form.date_fin)) {
      alert("Cette chambre est réservé a ces dates. Veuillez choisir une autre période.");
      return;
    }

    // PERSONNE EXISTANTE ?
    const { data: personneExistante } = await supabase
      .from("Personne")
      .select("*")
      .eq("Email", form.email)
      .single();

    let personneId = personneExistante?.id;

    // CRÉER PERSONNE SI BESOIN
    if (!personneId) {
      const { data: nouvellePersonne, error: pError } = await supabase
        .from("Personne")
        .insert([
          {
            Type: "Client",
            Telephone: form.telephone,
            Prenom: form.prenom,
            Nom: form.nom,
            Email: form.email,
          },
        ])
        .select()
        .single();

      if (pError) {
        console.error("Erreur Personne:", pError);
        alert("Erreur lors de la création du client.");
        return;
      }

      personneId = nouvellePersonne.id;
    }

    // CLIENT EXISTANT ?
    const { data: clientExistant } = await supabase
      .from("Client")
      .select("*")
      .eq("personne_id", personneId)
      .single();

    let clientId = clientExistant?.id;

    // 4CRÉER CLIENT SI BESOIN
    if (!clientId) {
      const { data: nouveauClient, error: cError } = await supabase
        .from("Client")
        .insert([{ personne_id: personneId }])
        .select()
        .single();

      if (cError) {
        console.error("Erreur Client:", cError);
        alert("Erreur lors de la création du client.");
        return;
      }

      clientId = nouveauClient.id;
    }

    // Vérifier le nombre de réservations pour appliquer un rabais fidélité
    let rabais = 0;

    const { count: nombreReservations, error: rCountError } = await supabase
      .from("Reservation")
      .select("*", { count: "exact", head: true })
      .eq("client_id", clientId);

    if (rCountError) {
      console.error("Erreur comptage réservations:", rCountError);
    }

    if (nombreReservations !== null && nombreReservations >= 3) {
      rabais = 0.10; // 10% de rabais
    }

    // Prix final avec éventuel rabais
    const prixFinal = rabais > 0 ? prixTotal * (1 - rabais) : prixTotal;

     const prixApplique = rabais > 0 ? prixTotal * (1 - rabais) : prixTotal;

    // ⭐ mettre à jour l'affichage
    setPrixFinal(prixApplique);

    // CRÉER RÉSERVATION
    const { data: reservation, error: rError } = await supabase
      .from("Reservation")
      .insert([{ client_id: clientId }])
      .select()
      .single();

    if (rError) {
      console.error("Erreur Reservation:", rError);
      alert("Erreur lors de la réservation.");
      return;
    }

    // CRÉER LIGNE RÉSERVATION
    const { error: lError } = await supabase
      .from("LigneReservation")
      .insert([
        {
          chambre_id: room.id,
          reservation_id: reservation.id,
          Checkin: form.date_debut,
          Checkout: form.date_fin,
          PrixTotal: prixFinal, // <-- prix avec rabais éventuel
        },
      ]);

    if (lError) {
      console.error("Erreur LigneReservation:", lError);
      alert("Erreur lors de la réservation.");
      return;
    }

    if (rabais > 0) {
      alert(`Réservation confirmée !\nUn rabais fidélité de 10% a été appliqué !\nTotal: ${prixFinal.toFixed(2)}$`);
    } else {
      alert("Réservation confirmée !");
    }

    // Reset du formulaire & du prix
    setForm({
      nom: "",
      prenom: "",
      email: "",
      telephone: "",
      date_debut: "",
      date_fin: "",
    });
    setPrixTotal(0);
  }

  return (
    <form className="reservation-form" onSubmit={submitReservation}>
      <div className="ligne-nom-prenom">
        <input
          className="input-half"
          name="nom"
          placeholder="Nom"
          value={form.nom}
          onChange={handleChange}
        />

        <input
          className="input-half"
          name="prenom"
          placeholder="Prénom"
          value={form.prenom}
          onChange={handleChange}
        />
      </div>

      <div className="Ligne2">
        <label>Checkin :</label>
        <input
          type="date"
          name="date_debut"
          value={form.date_debut}
          min={todayISO}
          onChange={handleChange}
        />

        <label>Checkout :</label>
        <input
          type="date"
          name="date_fin"
          value={form.date_fin}
          min={form.date_debut || todayISO}
          onChange={handleChange}
        />
      </div>

      <div className="Ligne3">
        <input
          name="telephone"
          placeholder="Téléphone"
          value={form.telephone}
          onChange={handleChange}
        />

        <input
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />

        <p>Total : {prixFinal}$</p>
        <button>Envoyer</button>
      </div>
    </form>
  );
}
