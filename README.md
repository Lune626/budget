# Mon budget

Une petite page de budget personnel mensuel, en français, qui tourne entièrement dans le navigateur.

- Saisie des revenus et des dépenses par catégorie, avec comparaison du **prévu** et du **réel**.
- Charges fixes comptées chaque mois, prévisionnel de fin de mois (simulation sur 10 000 scénarios).
- De petits chats qui rapportent chaque dépense dans un panier, un « Film du mois » et « La journée d'Omaï et Totoro ».
- Navigation de mois en mois, copie des opérations en CSV.

## Vos données

Tout est enregistré **dans votre navigateur** (`localStorage`) : rien n'est envoyé à un serveur, et chaque personne
a son propre budget. Conséquences :

- les données ne passent pas d'un appareil à l'autre ;
- vider les données du navigateur les efface.

Utilisez donc **Exporter mes données** (fichier `.json`) pour faire une sauvegarde ou changer d'appareil,
puis **Importer…** pour les remettre.

## Utilisation

1. Ouvrez la page, réglez le **budget prévu** de chaque catégorie (colonne de droite, en bas de page).
2. Ajoutez vos dépenses au fil du mois, et vos revenus quand ils arrivent.

## Publier sa propre copie

C'est un site statique (`index.html`, `style.css`, `app.js`), sans outil de build.
Sur GitHub : *Settings → Pages → Deploy from a branch → `main` / racine*.
