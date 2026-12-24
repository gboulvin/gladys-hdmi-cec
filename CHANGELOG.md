# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-08

### Added

- First version of the HDMI-CEC integration, created from the Gladys JavaScript template: TV and audio-system devices (power, volume and menu buttons) driven through `cec-client`, the `power_changed` scene trigger, the `send_key`, `set_power` and `select_source` scene actions, the HDMI-CEC remote dashboard widget and the `test_cec` configuration action.
- English, French, German and Spanish manifest texts, documentation and cover image.

### Removed

- The template demo devices (weather station, switch, light, plug, motion sensor, camera) and their scene entries.

[Unreleased]: https://github.com/gboulvin/gladys-hdmi-cec/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-hdmi-cec/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-hdmi-cec/releases/tag/v1.1.0
