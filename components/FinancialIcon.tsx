import React from 'react';
import { 
  Briefcase, Home, Car, Wifi, ShoppingBag, Zap, CreditCard, 
  School, Heart, Tv, Music, Film, Play, PenTool, Bot, Gamepad2, 
  Coffee, Smartphone, Hammer, ArrowUpRight, ArrowDownLeft, Gift
} from 'lucide-react';
import PrimeLogo from '../img/Amazon_Prime_logo_(2024).svg.png';
import AmazonLogo from '../img/amazon.png';
import IfoodLogo from '../img/ifood-logo-0.png';

interface FinancialIconProps {
  name: string;
  category: string;
  color: string;
  size?: number;
  className?: string;
}

const BrandIcon = ({ brand, color, size, className }: { brand: string; color?: string; size: number; className?: string }) => {
  const hex = (color || '').replace('#', '') || undefined;
  const src = hex ? `https://cdn.simpleicons.org/${brand}/${hex}` : `https://cdn.simpleicons.org/${brand}`;
  return (
    <img
      src={src}
      alt={brand}
      style={{ width: size, height: size, objectFit: 'contain' }}
      className={className}
    />
  );
};

const LocalOrCdnIcon = ({ localSrc, brand, color, size, className }: { localSrc: string; brand: string; color?: string; size: number; className?: string }) => {
  const hex = (color || '').replace('#', '') || undefined;
  const cdn = hex ? `https://cdn.simpleicons.org/${brand}/${hex}` : `https://cdn.simpleicons.org/${brand}`;
  return (
    <img
      src={localSrc}
      alt={brand}
      style={{ width: size, height: size, objectFit: 'contain' }}
      className={className}
      onError={(e) => { (e.currentTarget as HTMLImageElement).src = cdn; }}
    />
  );
};

// Brand SVGs
const NetflixIcon = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" fill={color} className="w-full h-full">
    <path d="M14.5 2H19v20h-4.5V8.8l-5 13.2H5V2h4.5v13.2L14.5 2z" />
  </svg>
);

const SpotifyIcon = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" fill={color} className="w-full h-full">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.59 14.42c-.26.43-.81.57-1.24.31-3.38-2.07-7.64-2.54-12.69-1.39-.49.11-.98-.21-1.09-.7-.11-.49.21-.98.7-1.09 5.53-1.26 10.33-.7 14.01 1.56.43.27.57.81.31 1.24zm1.79-3.17c-.32.52-1.01.69-1.52.37-3.93-2.42-9.91-3.12-14.54-1.71-.61.18-1.25-.17-1.43-.78-.18-.61.17-1.25.78-1.43 5.32-1.62 11.95-.82 16.34 1.88.52.32.69 1.01.37 1.53zm.1-3.32c-4.71-2.8-12.5-3.05-17.01-1.67-.7.21-1.44-.18-1.65-.88-.21-.7.18-1.44.88-1.65 5.16-1.57 13.68-1.27 19.08 1.93.63.37.83 1.18.46 1.81-.37.63-1.18.83-1.81.46z" />
  </svg>
);

const YouTubeIcon = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" fill={color} className="w-full h-full">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const AdobeIcon = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" fill={color} className="w-full h-full">
    <path d="M15.1 2H22v19.4L15.1 2zM2 2h6.9L2 21.4V2zM9.7 9.4l3.5 8.2h3.4l-6.9-15.6v7.4z"/>
  </svg>
);

const AmazonIcon = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" fill={color} className="w-full h-full">
    <path d="M13.6 13.7c-2.2 1.5-5.1 1.4-7.3.4.8 2.5 4.5 2.5 6.7.5.3-.2.7.3.4.6-2.8 2.5-8.1 2.6-10.3-.8-.4-.6 0-1.2.5-1.1 2.5-2 5.8-2.4 8.3-1 .2.1.5.3.7.6.4.5.7.5 1 .8zm6.7-8.5c-1-.5-2.5-.8-3.9-.3-1.5.5-2 1.7-2 3.2v.5c-1.1-1.4-2.7-2.3-4.4-2.3-2.8 0-5.2 2.2-5.2 5.3 0 2.8 2.2 4.9 5.1 4.9 1.7 0 3.1-.8 4.1-1.8l.2.9h3.7v-9.3c0-3.1-.2-3.4-1.9-3.4-1.3 0-2.3.4-3.2 1.3-.2.2.1.6.3.5.6-.6 1.5-1 2.2-1 .7 0 .9.3.9 1.5h-1.7c-3.4 0-5.2 1.7-5.2 4.1 0 1.6.9 2.7 2.7 1.6 0 3.2-1.1 3.9-2.5v-3.4c0-1.4.3-2.1 1.7-2.1.8 0 1.6.3 2.2.6.2.2.5 0 .3-.2z"/>
  </svg>
);

const XboxIcon = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" fill={color} className="w-full h-full">
      <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm4.83 15.96c-.32.15-.88.02-1.04-.22-.72-1.05-2.18-3.83-3.79-3.83-1.59 0-3.07 2.79-3.79 3.83-.16.24-.72.37-1.04.22-.48-.22-.44-.81-.23-1.29 1.21-2.78 3.11-5.22 4.4-7.27-.34-.38-.73-.76-1.17-1.12-.38-.32-.24-.95.25-.95.27 0 .54.08.78.22.7.41 1.11.87 1.42 1.27.33-.41.73-.87 1.44-1.27.24-.13.5-.22.78-.22.49 0 .63.63.25.95-.44.37-.83.74-1.17 1.12 1.29 2.05 3.19 4.49 4.4 7.27.21.48.25 1.07-.23 1.29z"/>
  </svg>
);

const OpenAIIcon = ({ color }: { color: string }) => (
    <svg viewBox="0 0 24 24" fill={color} className="w-full h-full">
        <path d="M20.9 10c.1-.6.1-1.2 0-1.8-.2-1.6-1.1-3-2.5-4-1.4-.9-3-1.2-4.6-.8-1.3-1.4-3.2-2.1-5.1-1.8-1.9.3-3.6 1.5-4.5 3.2-.1.6-.1 1.2 0 1.8.2 1.6 1.1 3 2.5 4 1.4.9 3 1.2 4.6.8 1.3 1.4 3.2 2.1 5.1 1.8 1.9-.3 3.6-1.5 4.5-3.2zm-3.2-3.5c1 1.2 1.1 2.9.4 4.3l-.2.5h-1.7c-.5 0-1-.2-1.4-.6l-2.3-2.3 1.7-3c.2-.3.5-.6.9-.8 1.1-.5 2.3-.3 3.2.4-.1.4-.3 1-.6 1.5zM8.6 5c.7-1.3 2.2-2 3.7-1.9 1.5.1 2.8 1 3.5 2.4l.2.5v1.8l-3.2-1.8c-.4-.2-.9-.3-1.4-.2L7.9 6.4c-.1-.4.3-1.1.7-1.4zM5.6 8.6c-.5 1.1-.5 2.3 0 3.5l.3.5 1.5-.9 1.6-2.8c.2-.4.3-.9.3-1.4 0 0 0 0 0-.1L7.1 6.2c-.9.3-1.7 1-2.1 1.8.4.1 1 .3 1.5.6-.3 0-.6 0-.9 0zm.7 8.4c-1-1.2-1.1-2.9-.4-4.3l.2-.5h1.7c.5 0 1 .2 1.4.6l2.3 2.3-1.7 3c-.2.3-.5.6-.9.8-1.1.5-2.3.3-3.2-.4.1-.4.3-1 .6-1.5zm8.8 2.3c-.7 1.3-2.2 2-3.7 1.9-1.5-.1-2.8-1-3.5-2.4l-.2-.5V16.5l3.2 1.8c.4.2.9.3 1.4.2l3.5-.6c.1.4-.3 1.1-.7 1.4zm3-3.6c.5-1.1.5-2.3 0-3.5l-.3-.5-1.5.9-1.6 2.8c-.2.4-.3.9-.3 1.4 0 0 0 0 0 .1l2.2 1.3c.9-.3 1.7-1 2.1-1.8-.4-.1-1-.3-1.5-.6.3-.3.6-.3.9-.1z"/>
    </svg>
);

export const FinancialIcon: React.FC<FinancialIconProps> = ({ name, category, color, size = 16, className }) => {
  const lowerName = name.toLowerCase();
  const brandColors: Record<string, string> = {
    netflix: '#E50914',
    spotify: '#1DB954',
    amazon: '#FF9900',
    primevideo: '#00A8E1',
    youtube: '#FF0000',
    adobe: '#FF0000',
    openai: '#10A37F',
    xbox: '#107C10',
    apple: '#000000',
    vivo: '#6D04DD',
    claro: '#E10000',
    nubank: '#8A05BE',
    disneyplus: '#113CCF'
  };
  
  // 1. Brand Checks
  if (lowerName.includes('netflix')) return <BrandIcon brand="netflix" color={brandColors.netflix} size={size} className={className} />;
  if (lowerName.includes('spotify')) return <BrandIcon brand="spotify" color={brandColors.spotify} size={size} className={className} />;
  if (lowerName.includes('amazon')) return <LocalOrCdnIcon localSrc={AmazonLogo} brand="amazon" color={brandColors.amazon} size={size} className={className} />;
  if (!lowerName.includes('amazon') && (lowerName.includes('prime') || lowerName.includes('video'))) return <img src={PrimeLogo} alt="Prime Video" style={{ width: size, height: size, objectFit: 'contain' }} className={className} />;
  if (lowerName.includes('disney')) return <MultiSourceIcon sources={[
    'https://www.vectorlogo.zone/logos/disneyplus/disneyplus-icon.svg',
    'https://www.logo.wine/a/logo/Disney%2B/Disney%2B-Logo.wine.svg'
  ]} brand={'disneyplus'} color={brandColors.disneyplus} size={size} className={className} />;
  if (lowerName.includes('youtube')) return <BrandIcon brand="youtube" color={brandColors.youtube} size={size} className={className} />;
  if (lowerName.includes('adobe')) return <MultiSourceIcon sources={[
    'https://www.vectorlogo.zone/logos/adobe/adobe-icon.svg',
    'https://www.logo.wine/a/logo/Adobe_Inc./Adobe_Inc.-Logo.wine.svg'
  ]} brand={'adobe'} color={brandColors.adobe} size={size} className={className} />;
  if (lowerName.includes('gpt') || lowerName.includes('openai')) return <BrandIcon brand="openai" color={brandColors.openai} size={size} className={className} />;
  if (lowerName.includes('xbox') || lowerName.includes('game pass')) return <MultiSourceIcon sources={[
    'https://www.vectorlogo.zone/logos/xbox/xbox-icon.svg',
    'https://www.logo.wine/a/logo/Xbox/Xbox-Logo.wine.svg'
  ]} brand={'xbox'} color={brandColors.xbox} size={size} className={className} />;
  if (lowerName.includes('apple')) return <BrandIcon brand="apple" color={brandColors.apple} size={size} className={className} />;
  if (lowerName.includes('vivo')) return <BrandIcon brand="vivo" color={brandColors.vivo} size={size} className={className} />;
  if (lowerName.includes('claro')) return <MultiSourceIcon sources={[
    'https://www.logo.wine/a/logo/Claro/Claro-Logo.wine.svg'
  ]} brand={'claro'} color={brandColors.claro} size={size} className={className} />;
  if (lowerName.includes('nubank')) return <BrandIcon brand="nubank" color={brandColors.nubank} size={size} className={className} />;
  if (lowerName.includes('jetbrains')) return <BrandIcon brand="jetbrains" size={size} className={className} />;
  if (lowerName.includes('intellij')) return <BrandIcon brand="intellijidea" size={size} className={className} />;
  if (lowerName.includes('pycharm')) return <BrandIcon brand="pycharm" size={size} className={className} />;
  if (lowerName.includes('webstorm')) return <BrandIcon brand="webstorm" size={size} className={className} />;
  if (lowerName.includes('phpstorm')) return <BrandIcon brand="phpstorm" size={size} className={className} />;
  if (lowerName.includes('clion')) return <BrandIcon brand="clion" size={size} className={className} />;
  if (lowerName.includes('datagrip')) return <BrandIcon brand="datagrip" size={size} className={className} />;
  if (lowerName.includes('rider')) return <BrandIcon brand="rider" size={size} className={className} />;
  if (lowerName.includes('rubymine')) return <BrandIcon brand="rubymine" size={size} className={className} />;
  if (lowerName.includes('ifood')) return <LocalOrCdnIcon localSrc={IfoodLogo} brand="ifood" color={'#EA1D2C'} size={size} className={className} />;

  // 2. Category Checks
  let Icon = CreditCard;

  switch (category) {
    case 'Salário': Icon = Briefcase; break;
    case 'Moradia': Icon = Home; break;
    case 'Transporte': Icon = Car; break;
    case 'Contas': Icon = Wifi; break;
    case 'Compras': Icon = ShoppingBag; break;
    case 'Freelance': Icon = Zap; break;
    case 'Educação': Icon = School; break;
    case 'Saúde': Icon = Heart; break;
    case 'Assinaturas': Icon = Tv; break;
    case 'Lazer': Icon = Gamepad2; break;
    case 'Alimentação': Icon = Coffee; break;
    case 'Investimentos': Icon = ArrowUpRight; break;
    case 'Dívidas': Icon = ArrowDownLeft; break;
    case 'Presentes': Icon = Gift; break;
    case 'Negócios': Icon = Smartphone; break;
    case 'Outros': Icon = CreditCard; break;
    default: Icon = CreditCard;
  }

  // Specific Overrides based on keywords if not branded
  if (lowerName.includes('carro') || lowerName.includes('uber')) Icon = Car;
  if (lowerName.includes('casa') || lowerName.includes('aluguel')) Icon = Home;
  if (lowerName.includes('curso') || lowerName.includes('faculdade')) Icon = School;
  if (lowerName.includes('reforma')) Icon = Hammer;

  return <Icon size={size} style={{ color }} className={className} />;
};
const MultiSourceIcon = ({ sources, brand, color, size, className }: { sources: string[]; brand: string; color?: string; size: number; className?: string }) => {
  const hex = (color || '').replace('#', '') || undefined;
  const cdn = hex ? `https://cdn.simpleicons.org/${brand}/${hex}` : `https://cdn.simpleicons.org/${brand}`;
  return (
    <img
      src={sources[0]}
      data-idx={0}
      alt={brand}
      style={{ width: size, height: size, objectFit: 'contain' }}
      className={className}
      onError={(e) => {
        const el = e.currentTarget as HTMLImageElement;
        const idx = Number(el.dataset.idx || '0');
        const next = sources[idx + 1];
        if (next) {
          el.dataset.idx = String(idx + 1);
          el.src = next;
        } else {
          el.src = cdn;
        }
      }}
    />
  );
};
