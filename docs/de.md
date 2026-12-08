# HDMI-CEC

TV und Verstärker per HDMI-CEC steuern: Strom, Quelle, Lautstärke, Tasten

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **HDMI-CEC** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Voraussetzungen

- Ein CEC-Adapter, den der Container der Integration erreicht: der CEC-Anschluss eines Raspberry Pi (`/dev/cec0`) oder ein USB-Adapter wie der von Pulse-Eight. Gladys muss dem Container Zugriff auf dieses Gerät geben.
- HDMI-CEC in den Einstellungen des Fernsehers aktiviert (oft Anynet+, Bravia Sync, Simplink, EasyLink... genannt).

## Konfiguration

Tragen Sie den **CEC-Adapter** ein (leer = automatische Erkennung), die logischen Adressen (Fernseher `0`, Audiosystem `5` in fast allen Fällen) und das Aktualisierungsintervall ein und speichern Sie. Die Schaltfläche **HDMI-CEC-Bus testen** prüft, ob der Fernseher antwortet.

## Verwendung

Die Integration legt zwei Geräte an, **TV** und **Audio system**. Beide haben einen Ein/Aus-Schalter, der im gewählten Intervall gelesen und bei einem Befehl aktualisiert wird. Das Audiosystem hat zusätzlich die Tasten Lauter, Leiser und Stumm, der Fernseher die Tasten Menü und Beenden. Fügen Sie sie Ihren Dashboards und Szenen hinzu.

## Szenen und Dashboards

- **Auslöser: Stromstatus geändert**: wird ausgelöst, wenn ein Fernseher oder Verstärker eingeschaltet wird oder in den Standby geht (Filter: Gerät, Zustand; Variable `state`). Der Stromstatus wird per Abfrage gelesen, eine Änderung mit der Fernbedienung wird beim nächsten Lesen erkannt.
- **Aktion: Fernbedienungstaste drücken**: sendet eine Taste (Pfeile, OK, Menü, Lautstärke, Stumm, Wiedergabe...) an Fernseher oder Audiosystem. Ausgabe `sent`.
- **Aktion: Ein- oder ausschalten**: schaltet ein Gerät ein oder in den Standby. Ausgabe `sent`.
- **Aktion: Fernseher-Eingang wechseln**: zeigt einen HDMI-Eingang (1 bis 4) auf dem Fernseher an. Ausgabe `sent`.
- **Widget: HDMI-CEC-Fernbedienung**: Live-Stromstatus von Fernseher und Audiosystem, mit Tasten für Ein/Standby und Lautstärke.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-hdmi-cec/issues).
