"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase/supabase";

interface ArriveeDuJour {
  ligne_id: string; 
  client_prenom: string;
  client_nom: string;
  email: string;
  telephone: string;
  chambre_nom: string;
  nb_lits: number;
  ville: string;
  checkin: string;
  checkout: string;
  prix_total: number;
}

export default function AdministrationPage() {

  // Correction fuseau horaire
  const auj = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

  const aujAffichage = auj.split("-").reverse().join("-");

  const [arrivees, setArrivees] = useState<ArriveeDuJour[]>([]);

  // 🔥 SUPPRESSION D’UNE LIGNE
  async function supprimerLigne(ligneId: string) {
    console.log("Suppression ligne ID =", ligneId, " type:", typeof ligneId);

    if (!ligneId) {
      console.error("ID vide -> impossible de supprimer");
      alert("Erreur : ID invalide");
      return;
    }

    const { error } = await supabase
      .from("LigneReservation")
      .delete()
      .eq("id", ligneId);

    if (error) {
      console.error("Erreur suppression :", error);
      alert("Échec de la suppression !");
      return;
    }

    // Retirer la carte supprimée
    setArrivees((prev) => prev.filter((a) => a.ligne_id !== ligneId));
  }

  useEffect(() => {
    async function loadAdminData() {
      const { data: lignes, error } = await supabase
        .from("LigneReservation")
        .select(`
          id,
          Checkin,
          Checkout,
          PrixTotal,
          chambre:chambre_id (
            id,
            Nom,
            NbLit,
            Ville
          ),
          reservation:reservation_id (
            id,
            client:client_id (
              personne:personne_id (
                Prenom,
                Nom,
                Email,
                Telephone
              )
            )
          )
        `)
        .eq("Checkin", auj);

      if (error) {
        console.error("Erreur chargement:", error);
        return;
      }

      if (!lignes || lignes.length === 0) {
        setArrivees([]);
        return;
      }

      const adapt = lignes.map((l: any) => {
        const pers = l.reservation?.client?.personne;
        const ch = l.chambre;

        return {
          ligne_id: String(l.id), // <-- Important : conversion en string
          client_prenom: pers?.Prenom ?? "",
          client_nom: pers?.Nom ?? "",
          email: pers?.Email ?? "",
          telephone: pers?.Telephone ?? "",
          chambre_nom: ch?.Nom ?? "Inconnue",
          nb_lits: ch?.NbLit ?? 0,
          ville: ch?.Ville ?? "",
          checkin: l.Checkin,
          checkout: l.Checkout,
          prix_total: l.PrixTotal ?? 0,
        };
      });

      setArrivees(adapt);
    }

    loadAdminData();
  }, [auj]);

  return (
    <div className="admin-container">
      <h2>Fenêtre d'administration</h2>

      <div className="admin-content">
        <div className="admin-Gauche">
          <p><strong>Arrivées du {aujAffichage} :</strong></p>

          {arrivees.length === 0 ? (
            <p>Aucune arrivée aujourd’hui</p>
          ) : (
            <div className="admin-grid">
              {arrivees.map((r) => (
                <div key={r.ligne_id} className="admin-card">
                  <strong>{r.client_prenom} {r.client_nom}</strong>
                  <br />Email : {r.email}
                  <br />Téléphone : {r.telephone}
                  <br /><br />

                  <strong>Chambre :</strong> {r.chambre_nom}
                  <br />Ville : {r.ville}
                  <br />Nombre de lits : {r.nb_lits}
                  <br /><br />

                  <strong>Check-in :</strong> {r.checkin}
                  <br /><strong>Check-out :</strong> {r.checkout}
                  <br /><br />

                  <strong>Prix total :</strong> {r.prix_total}$

                  <button
                    className="btn-supprimer"
                    onClick={() => supprimerLigne(r.ligne_id)}
                    style={{ marginLeft: "1rem" }}
                  >
                    Supprimer
                  </button>

                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
