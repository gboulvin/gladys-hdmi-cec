# HDMI-CEC

Controla TV y amplificadores por HDMI-CEC: encendido, fuente, volumen, teclas

## Instalación

1. En Gladys, abra **Integraciones** y después la tienda de integraciones externas.
2. Busque **HDMI-CEC** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Requisitos

- Un adaptador CEC accesible para el contenedor de la integración: el puerto CEC de una Raspberry Pi (`/dev/cec0`) o un adaptador USB como el de Pulse-Eight. Gladys debe dar al contenedor acceso a ese dispositivo.
- HDMI-CEC activado en los ajustes del televisor (a menudo llamado Anynet+, Bravia Sync, Simplink, EasyLink...).

## Configuración

Indique el **adaptador CEC** (vacío = detección automática), las direcciones lógicas (televisor `0`, sistema de audio `5` en casi todos los casos) y el intervalo de actualización, y guarde. El botón **Probar el bus HDMI-CEC** comprueba que el televisor responde.

## Uso

La integración crea dos dispositivos, **TV** y **Audio system**. Cada uno tiene un interruptor de encendido, leído en el intervalo elegido y actualizado cuando lo controla. El sistema de audio tiene además los botones Subir volumen, Bajar volumen y Silenciar, el televisor los botones Menú y Salir. Añádalos a sus paneles y escenas.

## Escenas y paneles

- **Disparador: Encendido modificado**: se activa cuando un televisor o amplificador se enciende o pasa a espera (filtros: dispositivo, estado; variable `state`). El encendido se lee por sondeo, así que un cambio hecho con el mando se ve en la lectura siguiente.
- **Acción: Pulsar una tecla del mando**: envía una tecla (flechas, OK, menú, volumen, silencio, reproducir...) al televisor o al sistema de audio. Salida `sent`.
- **Acción: Encender o poner en espera**: enciende un dispositivo o lo pone en espera. Salida `sent`.
- **Acción: Cambiar la entrada del televisor**: muestra una entrada HDMI (1 a 4) en el televisor. Salida `sent`.
- **Widget: Mando HDMI-CEC**: encendido en directo del televisor y del sistema de audio, con botones de encendido / espera y volumen.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-hdmi-cec/issues).
