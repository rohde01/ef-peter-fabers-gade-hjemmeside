import type { IconName } from '../lib/icons';

// Kortene under søgefeltet. query er den søgning, et tryk på kortet udfører.
export const shortcuts: { label: string; query: string; icon: IconName }[] = [
  { label: 'Nøgler', query: 'nøgle', icon: 'key' },
  { label: 'Vaskeri', query: 'vaskeri', icon: 'washer' },
  { label: 'Lys', query: 'pære', icon: 'bulb' },
  { label: 'Støj', query: 'støj', icon: 'speaker' },
  { label: 'Cykler', query: 'cykel', icon: 'bike' },
  { label: 'Varme', query: 'radiator', icon: 'thermometer' },
  { label: 'Røgalarm', query: 'røgalarm', icon: 'bell' },
  { label: 'Køb og salg', query: 'salg', icon: 'house' },
];
