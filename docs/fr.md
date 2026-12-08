# HDMI-CEC

Pilotez TV et amplis en HDMI-CEC : alimentation, source, volume, touches

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **HDMI-CEC** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Prérequis

- Un adaptateur CEC accessible au conteneur de l'intégration : le port CEC d'un Raspberry Pi (`/dev/cec0`) ou un adaptateur USB comme celui de Pulse-Eight. Gladys doit donner au conteneur l'accès à ce périphérique.
- HDMI-CEC activé dans les réglages du téléviseur (souvent nommé Anynet+, Bravia Sync, Simplink, EasyLink...).

## Configuration

Renseignez l'**adaptateur CEC** (vide = détection automatique), les adresses logiques (téléviseur `0`, système audio `5` dans presque tous les cas) et l'intervalle de rafraîchissement, puis enregistrez. Le bouton **Tester le bus HDMI-CEC** vérifie que le téléviseur répond.

## Utilisation

L'intégration crée deux appareils, **TV** et **Audio system**. Chacun a un interrupteur d'alimentation, lu à l'intervalle choisi et mis à jour quand vous le commandez. Le système audio a aussi des boutons Volume +, Volume - et Muet, le téléviseur des boutons Menu et Quitter. Ajoutez-les à vos tableaux de bord et à vos scènes.

## Scènes et tableaux de bord

- **Déclencheur : Alimentation modifiée** : se déclenche quand un téléviseur ou un ampli s'allume ou passe en veille (filtres : appareil, état ; variable `state`). L'alimentation est lue par interrogation : un changement fait avec la télécommande est vu à la lecture suivante.
- **Action : Appuyer sur une touche de télécommande** : envoie une touche (flèches, OK, menu, volume, muet, lecture...) au téléviseur ou au système audio. Sortie `sent`.
- **Action : Allumer ou mettre en veille** : allume un appareil ou le met en veille. Sortie `sent`.
- **Action : Changer l'entrée du téléviseur** : affiche une entrée HDMI (1 à 4) sur le téléviseur. Sortie `sent`.
- **Widget : Télécommande HDMI-CEC** : alimentation en direct du téléviseur et du système audio, avec boutons allumer / veille et volume.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-hdmi-cec/issues).
