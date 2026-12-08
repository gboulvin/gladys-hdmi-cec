# HDMI-CEC

Control TVs and amplifiers over HDMI-CEC: power, source, volume, keys

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **HDMI-CEC** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Requirements

- A CEC adapter reachable by the integration container: the CEC port of a Raspberry Pi (`/dev/cec0`) or a USB adapter such as the Pulse-Eight one. Gladys must give the container access to that device.
- HDMI-CEC enabled in the TV settings (often called Anynet+, Bravia Sync, Simplink, EasyLink...).

## Configuration

Fill in the **CEC adapter** (leave empty to auto-detect), the logical addresses (TV `0`, audio system `5` in nearly all cases) and the refresh interval, then save. The **Test the HDMI-CEC bus** button checks that the TV answers.

## Usage

The integration creates two devices, **TV** and **Audio system**. Each has a power switch, read at the chosen interval and updated when you command it. The audio system also has Volume up, Volume down and Mute buttons, the TV has Menu and Exit buttons. Add them to your dashboards and scenes.

## Scenes and dashboards

- **Trigger: Power changed**: fires when a TV or an amplifier is seen turning on or going to standby (filters: device, state; variable `state`). The power is read by polling, so a change made with the remote is seen at the next read.
- **Action: Press a remote key**: sends a key (arrows, OK, menu, volume, mute, play...) to the TV or the audio system. Output `sent`.
- **Action: Turn on or put on standby**: powers a device on or puts it on standby. Output `sent`.
- **Action: Switch the TV input**: shows an HDMI input (1 to 4) on the TV. Output `sent`.
- **Widget: HDMI-CEC remote**: live power of the TV and the audio system, with TV on / standby and volume buttons.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-hdmi-cec/issues).
