
import React, { useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

type Filtre = 'Toutes' | 'En attente';

const depensesInitiales: Depense[] = [
  {
    id: 1,
    libelle: 'Cahier',
    montant: 35,
    categorie: 'Cours',
    validee: true,
  },
  {
    id: 2,
    libelle: 'Transport',
    montant: 20,
    categorie: 'Transport',
    validee: false,
  },
  {
    id: 3,
    libelle: 'Livre',
    montant: 120,
    categorie: 'Cours',
    validee: true,
  },
  {
    id: 4,
    libelle: 'Café',
    montant: 15,
    categorie: 'Vie',
    validee: false,
  },
];

const BUDGET_INITIAL = 200;

function formaterMontant(valeur: number): string {
  return Number(valeur.toFixed(2)).toString().replace('.', ',');
}

export default function App() {
  const [depenses, setDepenses] =
    useState<Depense[]>(depensesInitiales);
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState(false);
  const [filtre, setFiltre] = useState<Filtre>('Toutes');
  const [editionId, setEditionId] = useState<number | null>(null);
  const prochainId = useRef(5);
  const nombreDepenses = depenses.length;
  const total = depenses.reduce(
    (somme, depense) => somme + depense.montant,
    0,
  );

  const totalValide = depenses
    .filter((depense) => depense.validee)
    .reduce((somme, depense) => somme + depense.montant, 0);

  const totalAttente = depenses
    .filter((depense) => !depense.validee)
    .reduce((somme, depense) => somme + depense.montant, 0);

  const budgetRestant = BUDGET_INITIAL - total;
  const depensesVisibles =
    filtre === 'Toutes'
      ? depenses
      : depenses.filter((depense) => !depense.validee);

  function reinitialiserFormulaire() {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setEditionId(null);
  }

  function afficherMessage(texte: string, estErreur = false) {
    setMessage(texte);
    setErreur(estErreur);
  }

  function validerFormulaire(): number | null {
    const nom = libelle.trim();
    const valeurSaisie = montant.trim();

    if (nom.length === 0) {
      afficherMessage('Veuillez saisir un libellé.', true);
      return null;
    }

    if (valeurSaisie.length === 0) {
      afficherMessage('Veuillez saisir un montant.', true);
      return null;
    }

    const formatValide = /^\d+([.,]\d{1,2})?$/.test(valeurSaisie);

    if (!formatValide) {
      afficherMessage(
        'Montant invalide : deux chiffres décimaux maximum.',
        true,
      );
      return null;
    }

    const valeur = Number(valeurSaisie.replace(',', '.'));

    if (!Number.isFinite(valeur) || valeur <= 0) {
      afficherMessage('Le montant doit être supérieur à zéro.', true);
      return null;
    }

    return valeur;
  }

  function enregistrerDepense() {
    const valeur = validerFormulaire();

    if (valeur === null) {
      return;
    }

    const nom = libelle.trim();

    if (editionId !== null) {
      setDepenses((anciennes) =>
        anciennes.map((depense) =>
          depense.id === editionId
            ? {
                ...depense,
                libelle: nom,
                montant: valeur,
                categorie,
              }
            : depense,
        ),
      );

      afficherMessage('Dépense modifiée avec succès.');
    } else {
      const nouvelleDepense: Depense = {
        id: prochainId.current,
        libelle: nom,
        montant: valeur,
        categorie,
        validee: false,
      };

      prochainId.current += 1;

      setDepenses((anciennes) => [
        ...anciennes,
        nouvelleDepense,
      ]);

      afficherMessage('Dépense ajoutée avec succès.');
    }

    reinitialiserFormulaire();
  }

  function changerStatut(id: number) {
    setDepenses((anciennes) =>
      anciennes.map((depense) =>
        depense.id === id
          ? { ...depense, validee: !depense.validee }
          : depense,
      ),
    );

    afficherMessage('Statut mis à jour.');
  }

  function supprimerDepense(id: number) {
    setDepenses((anciennes) =>
      anciennes.filter((depense) => depense.id !== id),
    );

    if (editionId === id) {
      reinitialiserFormulaire();
    }

    afficherMessage('Dépense supprimée.');
  }

  function modifierDepense(depense: Depense) {
    setLibelle(depense.libelle);
    setMontant(String(depense.montant));
    setCategorie(depense.categorie);
    setEditionId(depense.id);

    afficherMessage('Modification en cours.');
  }

  function annulerModification() {
    reinitialiserFormulaire();
    afficherMessage('Modification annulée.');
  }

  return (
    <View style={styles.page}>
      <FlatList
        data={depensesVisibles}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <View style={styles.entete}>
              <Text style={styles.titre}>CampusBudget</Text>
              <Text style={styles.sousTitre}>
                Mes dépenses étudiantes
              </Text>
            </View>

            <View style={styles.resume}>
              <Text style={styles.statistique}>
                Nombre de dépenses : {nombreDepenses}
              </Text>

              <Text style={styles.statistique}>
                Total : {formaterMontant(total)} MAD
              </Text>

              <Text style={styles.statistique}>
                Montant validé : {formaterMontant(totalValide)} MAD
              </Text>

              <Text style={styles.statistique}>
                Montant en attente : {formaterMontant(totalAttente)} MAD
              </Text>

              <Text style={styles.statistique}>
                {budgetRestant >= 0
                  ? `Budget restant : ${formaterMontant(budgetRestant)} MAD`
                  : `Budget dépassé de ${formaterMontant(Math.abs(budgetRestant))} MAD`}
              </Text>
            </View>

            <View style={styles.formulaire}>
              <Text style={styles.titreSection}>
                {editionId === null
                  ? 'Ajouter une dépense'
                  : 'Modifier une dépense'}
              </Text>

              <TextInput
                placeholder="Libellé de la dépense"
                value={libelle}
                onChangeText={setLibelle}
                style={styles.champ}
              />

              <TextInput
                placeholder="Montant en MAD"
                value={montant}
                onChangeText={setMontant}
                keyboardType="decimal-pad"
                style={styles.champ}
              />

              <Text style={styles.labelCategorie}>
                Choisir une catégorie :
              </Text>

              <View style={styles.categories}>
                {(['Cours', 'Transport', 'Vie'] as Categorie[]).map(
                  (element) => (
                    <Pressable
                      key={element}
                      onPress={() => setCategorie(element)}
                      style={[
                        styles.boutonCategorie,
                        categorie === element &&
                          styles.categorieActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.texteCategorie,
                          categorie === element &&
                            styles.texteCategorieActive,
                        ]}
                      >
                        {element}
                      </Text>
                    </Pressable>
                  ),
                )}
              </View>

              <Pressable
                onPress={enregistrerDepense}
                style={styles.boutonPrincipal}
              >
                <Text style={styles.texteBoutonPrincipal}>
                  {editionId === null ? 'Ajouter' : 'Enregistrer'}
                </Text>
              </Pressable>

              {editionId !== null && (
                <Pressable
                  onPress={annulerModification}
                  style={styles.boutonAnnuler}
                >
                  <Text style={styles.texteAnnuler}>
                    Annuler la modification
                  </Text>
                </Pressable>
              )}

              {message.length > 0 && (
                <Text
                  style={[
                    styles.message,
                    erreur && styles.messageErreur,
                  ]}
                >
                  {message}
                </Text>
              )}
            </View>

            <Text style={styles.titreSection}>
              Liste des dépenses
            </Text>

            <View style={styles.filtres}>
              {(['Toutes', 'En attente'] as Filtre[]).map(
                (element) => (
                  <Pressable
                    key={element}
                    onPress={() => setFiltre(element)}
                    style={[
                      styles.boutonFiltre,
                      filtre === element && styles.filtreActif,
                    ]}
                  >
                    <Text
                      style={[
                        styles.texteFiltre,
                        filtre === element && styles.texteFiltreActif,
                      ]}
                    >
                      {element}
                    </Text>
                  </Pressable>
                ),
              )}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.titreCarte}>
              {item.libelle} : {formaterMontant(item.montant)} MAD
            </Text>

            <Text style={styles.information}>
              Catégorie : {item.categorie}
            </Text>

            <Text
              style={[
                styles.statut,
                item.validee ? styles.statutValide : styles.statutAttente,
              ]}
            >
              {item.validee ? 'Validée' : 'En attente'}
            </Text>

            <View style={styles.actions}>
              <Pressable
                onPress={() => changerStatut(item.id)}
                style={styles.boutonAction}
              >
                <Text style={styles.texteAction}>
                  {item.validee ? 'Remettre en attente' : 'Valider'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => modifierDepense(item)}
                style={styles.boutonAction}
              >
                <Text style={styles.texteAction}>Modifier</Text>
              </Pressable>

              <Pressable
                onPress={() => supprimerDepense(item.id)}
                style={styles.boutonAction}
              >
                <Text style={styles.texteAction}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.vide}>
            Aucune dépense pour le moment.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F2F7FD',
    paddingTop: 45,
  },
  contenu: {
    paddingHorizontal: 18,
    paddingBottom: 35,
  },
  entete: {
    marginBottom: 15,
  },
  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00235C',
  },
  sousTitre: {
    fontSize: 16,
    color: '#566278',
    marginTop: 5,
  },
  resume: {
    backgroundColor: '#DCEBFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 18,
  },
  statistique: {
    color: '#00235C',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 5,
  },
  formulaire: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#DAE6F5',
  },
  titreSection: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00235C',
    marginBottom: 12,
  },
  champ: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#B8CEE8',
    borderRadius: 9,
    padding: 12,
    marginBottom: 10,
    fontSize: 16,
    color: '#00235C',
  },
  labelCategorie: {
    color: '#00235C',
    fontWeight: '600',
    marginBottom: 8,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  boutonCategorie: {
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 8,
    backgroundColor: '#E7F0FF',
    marginRight: 8,
    marginBottom: 6,
  },
  categorieActive: {
    backgroundColor: '#003796',
  },
  texteCategorie: {
    color: '#003796',
    fontWeight: '600',
  },
  texteCategorieActive: {
    color: 'white',
  },
  boutonPrincipal: {
    backgroundColor: '#003796',
    borderRadius: 9,
    padding: 13,
    alignItems: 'center',
  },
  texteBoutonPrincipal: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  boutonAnnuler: {
    backgroundColor: '#E7F0FF',
    borderRadius: 9,
    padding: 11,
    alignItems: 'center',
    marginTop: 8,
  },
  texteAnnuler: {
    color: '#003796',
    fontWeight: '600',
  },
  message: {
    color: '#167049',
    marginTop: 10,
    fontSize: 14,
  },
  messageErreur: {
    color: '#B42318',
  },
  filtres: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  boutonFiltre: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#E7F0FF',
    marginRight: 9,
  },
  filtreActif: {
    backgroundColor: '#003796',
  },
  texteFiltre: {
    color: '#003796',
    fontWeight: '600',
  },
  texteFiltreActif: {
    color: 'white',
  },
  carte: {
    backgroundColor: 'white',
    borderRadius: 11,
    padding: 14,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: '#DAE6F5',
  },
  titreCarte: {
    fontSize: 17,
    color: '#00235C',
    fontWeight: 'bold',
    marginBottom: 6,
  },
  information: {
    color: '#566278',
    marginBottom: 5,
  },
  statut: {
    fontWeight: '600',
    marginBottom: 10,
  },
  statutValide: {
    color: '#167049',
  },
  statutAttente: {
    color: '#995B19',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  boutonAction: {
    backgroundColor: '#E7F0FF',
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginRight: 7,
    marginBottom: 5,
  },
  texteAction: {
    color: '#003796',
    fontWeight: '600',
    fontSize: 13,
  },
  vide: {
    textAlign: 'center',
    color: '#566278',
    marginTop: 25,
    fontSize: 15,
  },
});
