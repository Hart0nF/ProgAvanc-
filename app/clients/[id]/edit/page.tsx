"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabase/supabase";

export default function EditClientPage() {
  const params = useParams();
  const router = useRouter();

  const clientId = params.id as string;

  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    email: "",
    telephone: "",
  });

  const [loading, setLoading] = useState(true);

  // ✅ Charger les infos du client
  useEffect(() => {
    async function loadClient() {
      if (!clientId) return;

      const { data, error } = await supabase
        .from("Client")
        .select(`
          id,
          personne:personne_id (
            Prenom,
            Nom,
            Email,
            Telephone,
            id
          )
        `)
        .eq("id", clientId)
        .single();

      if (error || !data) {
        console.error("Erreur chargement client:", error);
        return;
      }

      // ✅ personne est un tableau → on prend le premier élément
      const p = Array.isArray(data.personne) ? data.personne[0] : data.personne;

      setForm({
        prenom: p?.Prenom || "",
        nom: p?.Nom || "",
        email: p?.Email || "",
        telephone: p?.Telephone || "",
      });

      setLoading(false);
    }

    loadClient();
  }, [clientId]);

  // ✅ Soumettre les modifications
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // 1️⃣ Retrouver l'id personne
    const { data: clientData } = await supabase
      .from("Client")
      .select("personne_id")
      .eq("id", clientId)
      .single();

    if (!clientData) {
      alert("Erreur : client introuvable.");
      return;
    }

    const personneId = clientData.personne_id;

    // 2️⃣ Mise à jour Personne
    const { error } = await supabase
      .from("Personne")
      .update({
        Prenom: form.prenom,
        Nom: form.nom,
        Email: form.email,
        Telephone: form.telephone,
      })
      .eq("id", personneId);

    if (error) {
      alert("Erreur lors de la mise à jour.");
      return;
    }

    alert("✅ Modifications enregistrées !");
    router.push("/clients");
  }

  if (loading) return <p>Chargement...</p>;

    return (
        <div className="edit-container">
            <h2 className="edit-title">Modifier le client</h2>

            <form className="edit-form" onSubmit={handleSubmit}>
                <input
                    className="edit-input"
                    value={form.prenom}
                    onChange={(e) => setForm({ ...form, prenom: e.target.value })}
                    placeholder="Prénom"
                />

                <input
                    className="edit-input"
                    value={form.nom}
                    onChange={(e) => setForm({ ...form, nom: e.target.value })}
                    placeholder="Nom"
                />

                <input
                    className="edit-input"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Email"
                />

                <input
                    className="edit-input"
                    value={form.telephone}
                    onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                    placeholder="Téléphone"
                />

                <button className="edit-button">
                    Enregistrer
                </button>
            </form>
        </div>
    );
}
