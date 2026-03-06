export const AP_CATALOG = {
  // ── Wi-Fi 5 ───────────────────────────────────────────────────
  'NWA1123ACv3': {
    id: 'NWA1123ACv3',
    name: 'Zyxel NWA1123-AC v3',
    standard: 'Wi-Fi 5 AC1200',
    frequencies: ['2.4', '5'],
    txPower: { '2.4': 20, '5': 20 },
    antennaGain: { '2.4': 2, '5': 3 },
    color: '#E74C3C',
  },

  // ── Wi-Fi 6 ───────────────────────────────────────────────────
  NWA50AX: {
    id: 'NWA50AX',
    name: 'Zyxel NWA50AX',
    standard: 'Wi-Fi 6 AX1800',
    frequencies: ['2.4', '5'],
    txPower: { '2.4': 23, '5': 26 },
    antennaGain: { '2.4': 3, '5': 4 },
    color: '#4A90D9',
  },
  NWA110AX: {
    id: 'NWA110AX',
    name: 'Zyxel NWA110AX',
    standard: 'Wi-Fi 6 AX1800',
    frequencies: ['2.4', '5'],
    txPower: { '2.4': 23, '5': 23 },
    antennaGain: { '2.4': 5, '5': 6 },
    color: '#5BA85A',
  },
  NWA210AX: {
    id: 'NWA210AX',
    name: 'Zyxel NWA210AX',
    standard: 'Wi-Fi 6 AX3000',
    frequencies: ['2.4', '5'],
    txPower: { '2.4': 23, '5': 25 },
    antennaGain: { '2.4': 5, '5': 6 },
    color: '#E8A838',
  },
  WAX650S: {
    id: 'WAX650S',
    name: 'Zyxel WAX650S',
    standard: 'Wi-Fi 6 AX3600',
    frequencies: ['2.4', '5'],
    txPower: { '2.4': 28, '5': 28 },
    antennaGain: { '2.4': 5.8, '5': 3 },
    color: '#9B59B6',
  },

  // ── Wi-Fi 6E (6 GHz) ──────────────────────────────────────────
  'NWA220AX-6E': {
    id: 'NWA220AX-6E',
    name: 'Zyxel NWA220AX-6E',
    standard: 'Wi-Fi 6E AXE5400',
    frequencies: ['2.4', '5', '6'],
    txPower: { '2.4': 24, '5': 25, '6': 24 },
    antennaGain: { '2.4': 3, '5': 5, '6': 6 },
    color: '#FF9800',
  },

  // ── Wi-Fi 7 ───────────────────────────────────────────────────
  NWA50BE: {
    id: 'NWA50BE',
    name: 'Zyxel NWA50BE',
    standard: 'Wi-Fi 7 BE5100',
    frequencies: ['2.4', '5'],
    txPower: { '2.4': 26, '5': 25 },
    antennaGain: { '2.4': 2, '5': 3 },
    color: '#F06292',
  },
  NWA130BE: {
    id: 'NWA130BE',
    name: 'Zyxel NWA130BE',
    standard: 'Wi-Fi 7 BE11000',
    frequencies: ['2.4', '5', '6'],
    txPower: { '2.4': 27, '5': 25, '6': 23 },
    antennaGain: { '2.4': 3, '5': 5, '6': 5 },
    color: '#00BCD4',
  },
  WBE630S: {
    id: 'WBE630S',
    name: 'Zyxel WBE630S',
    standard: 'Wi-Fi 7 BE12300',
    frequencies: ['2.4', '5', '6'],
    txPower: { '2.4': 26, '5': 28, '6': 25 },
    antennaGain: { '2.4': 1.5, '5': 3, '6': 3 },
    color: '#00897B',
  },
  WBE660S: {
    id: 'WBE660S',
    name: 'Zyxel WBE660S',
    standard: 'Wi-Fi 7 BE22000',
    frequencies: ['2.4', '5', '6'],
    txPower: { '2.4': 29, '5': 28, '6': 23 },
    antennaGain: { '2.4': 3, '5': 5, '6': 5 },
    color: '#7B1FA2',
  },
};
