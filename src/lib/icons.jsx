import {
  Sparkles,
  Building2,
  Trees,
  Hammer,
  Recycle,
  Users,
  Layers,
  Leaf,
  Zap,
  Wallet,
  BadgeCheck,
  ShieldCheck,
  HardHat,
  Truck,
  Droplets,
  HeartHandshake,
  Clock,
  Check,
} from 'lucide-react';

export const ICONS = {
  sparkles: Sparkles,
  building: Building2,
  trees: Trees,
  hammer: Hammer,
  recycle: Recycle,
  users: Users,
  layers: Layers,
  leaf: Leaf,
  zap: Zap,
  wallet: Wallet,
  'badge-check': BadgeCheck,
  'shield-check': ShieldCheck,
  'hard-hat': HardHat,
  truck: Truck,
  droplets: Droplets,
  'heart-handshake': HeartHandshake,
  clock: Clock,
  check: Check,
};

export const ICON_OPTIONS = [
  { key: 'sparkles', label: 'Étincelles — nettoyage' },
  { key: 'building', label: 'Immeuble — vitrerie' },
  { key: 'trees', label: 'Arbres — espaces verts' },
  { key: 'hammer', label: 'Marteau — travaux' },
  { key: 'recycle', label: 'Recyclage — déchets' },
  { key: 'users', label: 'Équipe — personnel' },
  { key: 'layers', label: 'Calques — service complet' },
  { key: 'leaf', label: 'Feuille — environnement' },
  { key: 'zap', label: 'Éclair — réactivité' },
  { key: 'wallet', label: 'Portefeuille — budget' },
  { key: 'badge-check', label: 'Badge vérifié — compétence' },
  { key: 'shield-check', label: 'Bouclier — sécurité' },
  { key: 'hard-hat', label: 'Casque — EPI' },
  { key: 'truck', label: 'Camion — logistique' },
  { key: 'droplets', label: 'Gouttes — assainissement' },
  { key: 'heart-handshake', label: 'Poignée de main — confiance' },
  { key: 'clock', label: 'Horloge — ponctualité' },
  { key: 'check', label: 'Coche — engagement' },
];

export function ContentIcon({ name, ...props }) {
  const Cmp = ICONS[name] || Sparkles;
  return <Cmp aria-hidden="true" {...props} />;
}
