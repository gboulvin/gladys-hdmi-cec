// -----------------------------------------------------------------------------
// Texts shown by the code (action messages, widget toasts): multi-language
// objects, the core picks the language of the user.
// -----------------------------------------------------------------------------

export const MESSAGES = {
  cecOk: {
    en: 'HDMI-CEC works: the TV answered.',
    fr: 'HDMI-CEC fonctionne : le téléviseur a répondu.',
    de: 'HDMI-CEC funktioniert: Der Fernseher hat geantwortet.',
    es: 'HDMI-CEC funciona: el televisor ha respondido.',
  },
  cecNoAnswer: {
    en: 'The TV did not answer: check the adapter, the cable and that CEC is enabled on the TV.',
    fr: "Le téléviseur n'a pas répondu : vérifiez l'adaptateur, le câble et que le CEC est activé sur le téléviseur.",
    de: 'Der Fernseher hat nicht geantwortet: Prüfen Sie Adapter, Kabel und ob CEC am Fernseher aktiviert ist.',
    es: 'El televisor no ha respondido: compruebe el adaptador, el cable y que CEC esté activado en el televisor.',
  },
  cecUnavailable: {
    en: 'cec-client could not run: no CEC adapter is available to the container.',
    fr: "cec-client n'a pas pu s'exécuter : aucun adaptateur CEC n'est accessible au conteneur.",
    de: 'cec-client konnte nicht ausgeführt werden: Dem Container steht kein CEC-Adapter zur Verfügung.',
    es: 'cec-client no pudo ejecutarse: el contenedor no tiene acceso a ningún adaptador CEC.',
  },
  done: {
    en: 'Command sent.',
    fr: 'Commande envoyée.',
    de: 'Befehl gesendet.',
    es: 'Comando enviado.',
  },
};
