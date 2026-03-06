Contexte et objectif
Tu vas développer une application web complète de simulation de couverture Wi-Fi en intérieur, similaire au mode Planning de NetSpot. L'application doit permettre de dessiner un plan de bâtiment, de placer des bornes Wi-Fi, et de visualiser la couverture sous forme de heatmap.
L'application doit être entièrement dans le navigateur (pas de backend requis), développée en React avec Tailwind CSS. Toute la logique de simulation tourne côté client en JavaScript.

Stack technique

React (hooks, pas de class components)
Tailwind CSS pour le style
Canvas HTML5 pour le rendu du plan et de la heatmap
Pas de backend — tout est client-side
Librairies autorisées : lucide-react pour les icônes, éventuellement lodash pour les utilitaires


Structure générale de l'interface
L'interface est divisée en deux zones :
Panneau gauche (sidebar ~300px) : outils, paramètres, liste des éléments posés
Zone centrale (canvas principal) : plan du bâtiment, interactive

Fonctionnalité 1 — Gestion du plan de fond
Import d'image

Bouton "Importer un plan" qui ouvre un file picker acceptant PNG, JPG, SVG
L'image importée s'affiche en arrière-plan du canvas, avec opacité réglable (slider 20% à 100%) pour servir de calque de traçage
L'image est redimensionnable et repositionnable (drag, pas besoin de rotation)
Bouton pour supprimer l'image de fond

Calibration de l'échelle

Après import, l'utilisateur peut tracer un segment sur l'image et entrer la distance réelle correspondante en mètres
Cela définit le ratio pixels/mètre utilisé pour tous les calculs de propagation
Afficher en permanence l'échelle courante (ex: "1m = 42px")


Fonctionnalité 2 — Dessin du plan
Outils de dessin disponibles (toolbar en haut ou dans la sidebar)
Outil Mur : tracé de segments de mur en cliquant point à point. Double-clic pour terminer un tracé. Les points s'accrochent automatiquement (snap) aux extrémités de murs existants à moins de 10px.
Chaque mur a les propriétés suivantes :

Type de matériau (sélectionnable avant ou après le tracé) parmi cette liste avec leurs coefficients d'atténuation en dB :

MatériauAtténuation (dB)Épaisseur typiqueCloison plâtre/BA133 dB10 cmMur béton léger10 dB15 cmMur béton armé18 dB20 cmBrique8 dB10 cmVerre simple2 dB0.5 cmVerre feuilleté/double vitrage7 dB2 cmBois/OSB4 dB2 cmMétal/acier26 dB1 cmPlafond/dalle béton15 dB20 cm

Épaisseur personnalisée (champ numérique en cm, la valeur typique est pré-remplie selon le matériau)
Couleur d'affichage selon le matériau (code couleur fixe par type, ex : béton armé = gris foncé, verre = bleu clair, métal = orange)
Épaisseur visuelle du trait proportionnelle à l'épaisseur réelle (plafonnée visuellement)

Outil Sélection : clic sur un mur ou une borne pour le sélectionner. L'élément sélectionné est mis en surbrillance. Le panneau gauche affiche ses propriétés éditables.
Outil Suppression : clic sur un élément pour le supprimer.
Outil Déplacement : drag d'un point d'extrémité de mur pour le repositionner. Tous les murs connectés à ce point bougent avec lui.
Édition des propriétés
Quand un mur est sélectionné, afficher dans la sidebar :

Dropdown matériau
Champ épaisseur (cm)
Longueur calculée automatiquement en mètres (si l'échelle est définie)
Bouton supprimer

Grille et snap

Grille optionnelle (toggle) avec espacement paramétrable (20px par défaut)
Option snap to grid
Snap automatique aux extrémités de murs existants (toujours actif)

Zoom et pan

Zoom molette souris (limites : 0.2x à 5x)
Pan avec clic molette ou espace maintenu + drag
Bouton "Reset vue" pour revenir au zoom 1x centré


Fonctionnalité 3 — Bornes Wi-Fi
Liste des bornes disponibles
Intégrer les bornes Zyxel suivantes (les plus vendues en environnement pro) avec leurs caractéristiques réelles :
Zyxel NWA50AX
  - Fréquences : 2.4 GHz + 5 GHz (Wi-Fi 6 AX1800)
  - Puissance TX : 23 dBm (2.4 GHz) / 23 dBm (5 GHz)
  - EIRP max : 20 dBm
  - Portée estimée en espace libre : 50m
  - Gain antenne : 3 dBi (2.4GHz) / 4 dBi (5GHz)
  - Couleur repère : #4A90D9

Zyxel NWA110AX
  - Fréquences : 2.4 GHz + 5 GHz (Wi-Fi 6 AX1800)
  - Puissance TX : 26 dBm
  - EIRP max : 23 dBm
  - Portée estimée en espace libre : 70m
  - Gain antenne : 4 dBi (2.4GHz) / 5 dBi (5GHz)
  - Couleur repère : #5BA85A

Zyxel NWA210AX
  - Fréquences : 2.4 GHz + 5 GHz (Wi-Fi 6E AX3000)
  - Puissance TX : 26 dBm
  - EIRP max : 23 dBm
  - Portée estimée en espace libre : 80m
  - Gain antenne : 4 dBi / 5 dBi
  - Couleur repère : #E8A838

Zyxel WAX650S
  - Fréquences : 2.4 GHz + 5 GHz + 6 GHz (Wi-Fi 6E AX5400, triband)
  - Puissance TX : 27 dBm
  - EIRP max : 24 dBm
  - Portée estimée en espace libre : 100m
  - Gain antenne : 5 dBi / 6 dBi / 6 dBi
  - Couleur repère : #9B59B6

Zyxel NWA1123-AC v3 (modèle entrée de gamme courant)
  - Fréquences : 2.4 GHz + 5 GHz (Wi-Fi 5 AC1200)
  - Puissance TX : 20 dBm
  - EIRP max : 18 dBm
  - Portée estimée en espace libre : 40m
  - Gain antenne : 2 dBi / 3 dBi
  - Couleur repère : #E74C3C
Pour chaque borne, afficher dans la sidebar une carte avec : nom du modèle, standard Wi-Fi, puissance TX, les fréquences disponibles.
Placement des bornes

En mode "Borne", sélectionner d'abord le modèle dans la sidebar, puis cliquer sur le canvas pour poser la borne
La borne est représentée par une icône distincte (cercle avec une onde stylisée) de la couleur repère du modèle
La borne posée affiche son nom en petit en dessous
On peut déplacer une borne posée avec l'outil Sélection + drag
Paramètre par borne : choix de la fréquence simulée (2.4 GHz ou 5 GHz, ou 6 GHz si supporté)
Paramètre par borne : niveau de puissance TX (slider, de -6 dBm à +3 dBm par rapport à la valeur nominale du modèle, pour simuler un réglage manuel)


Fonctionnalité 4 — Simulation et heatmap
Déclenchement
Bouton "Lancer la simulation" bien visible (vert, en bas de la sidebar ou en haut). La simulation se relance aussi automatiquement si ce mode est activé et qu'un élément est déplacé (toggle "Recalcul auto").
Algorithme de simulation
La simulation doit implémenter un ray casting simplifié combiné au modèle FSPL + atténuation par obstacle :
Pour chaque pixel de la grille de simulation (résolution : 1 point tous les 3 pixels du canvas en coordonnées réelles) :

Pour chaque borne active :
a. Calculer la distance euclidienne d en mètres entre la borne et le pixel (en utilisant le ratio pixels/mètre)
b. Calculer le FSPL (Free Space Path Loss) :
FSPL(dB) = 20*log10(d) + 20*log10(f_MHz) + 20*log10(4π/c) 
soit approximativement pour 2.4 GHz : FSPL ≈ 40 + 20*log10(d)
et pour 5 GHz : FSPL ≈ 46 + 20*log10(d)
c. Tracer un segment de rayon entre la borne et le pixel, et détecter les intersections avec tous les murs du plan (algorithme d'intersection segment-segment standard)
d. Pour chaque mur intersecté, ajouter son atténuation en dB au total
e. Calculer le signal reçu : Rx = P_tx + G_antenne - FSPL - somme_attenuations
f. Clamper entre -95 dBm (plancher bruit) et -20 dBm (max)
Prendre le signal maximum parmi toutes les bornes pour ce pixel (best AP selection)

Niveaux de signal et couleurs de la heatmap (gradient type NetSpot) :
NiveauCouleur> -50 dBm (excellent)Vert vif #00C800-50 à -60 dBm (bon)Vert clair #64C800-60 à -67 dBm (correct)Jaune-vert #C8C800-67 à -70 dBm (faible)Orange #C86400-70 à -80 dBm (mauvais)Rouge #C80000< -80 dBm (hors couverture)Transparent ou rouge très sombre
La heatmap doit être rendue avec une interpolation bilinéaire entre les points calculés pour obtenir un rendu lisse (pas de pixels carrés visibles).
La heatmap est rendue sur un canvas séparé superposé au canvas principal, avec une opacité globale réglable (slider 30% à 90%) pour voir le plan en dessous.
Légende
Afficher une légende fixe en bas à gauche de la heatmap avec les niveaux de signal et leurs couleurs.
Performance
Le calcul peut bloquer le thread principal pour des plans simples. Si le canvas dépasse 1000x1000px de résolution réelle, afficher une barre de progression et effectuer le calcul en chunks avec setTimeout pour ne pas freezer l'interface.

Fonctionnalité 5 — Persistance et export

Sauvegarde locale : bouton "Sauvegarder" qui sérialise l'état complet (murs, bornes, image de fond en base64, échelle) en JSON et le télécharge comme fichier .wifiplan
Chargement : bouton "Ouvrir" qui recharge un fichier .wifiplan
Export PNG : bouton "Exporter image" qui génère un PNG du canvas avec la heatmap superposée au plan (sans l'UI), avec la légende et les infos des bornes


Détails UX importants

Curseur qui change selon l'outil actif (crosshair pour dessin, pointer pour sélection, etc.)
Affichage en temps réel des coordonnées de la souris en mètres (si l'échelle est définie) dans un coin du canvas
Tooltip au survol des bornes posées affichant le modèle, la fréquence simulée et le niveau TX
Undo/Redo (Ctrl+Z / Ctrl+Y) pour les actions de dessin et placement (historique de 30 états)
Raccourcis clavier : V = outil sélection, W = outil mur, A = outil borne, Delete = supprimer sélection, Échap = désélectionner/annuler tracé en cours
Panneau des bornes posées dans la sidebar : liste avec possibilité de les activer/désactiver individuellement pour la simulation (toggle par borne)


Ce que l'application ne doit PAS faire

Pas de backend, pas de serveur, pas d'API externe
Pas de ray tracing 3D ou de simulation multi-étages (rester en 2D)
Pas de base de données — tout est en mémoire et fichier local
Ne pas sur-optimiser prématurément — le code doit rester lisible et maintenable