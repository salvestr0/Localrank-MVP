export const markets = [
  {
    country: 'Malaysia', flag: '🇲🇾', currency: 'MYR', label: 'Malaysia',
    cities: [
      { name: 'Kuala Lumpur', live: true, note: 'Live now' },
      { name: 'Petaling Jaya', live: false, note: 'Opening soon' },
      { name: 'George Town', live: false, note: 'Opening soon' },
      { name: 'Johor Bahru', live: false, note: 'Opening soon' }
    ]
  },
  {
    country: 'Singapore', flag: '🇸🇬', currency: 'SGD', label: 'Singapore',
    cities: [{ name: 'Singapore', live: true, note: 'Live now' }]
  },
  {
    country: 'Thailand', flag: '🇹🇭', currency: 'THB', label: 'Thailand',
    cities: [
      { name: 'Bangkok', live: true, note: 'Live now' },
      { name: 'Chiang Mai', live: false, note: 'Opening soon' },
      { name: 'Phuket', live: false, note: 'Opening soon' }
    ]
  },
  {
    country: 'Indonesia', flag: '🇮🇩', currency: 'IDR', label: 'Indonesia',
    cities: [{ name: 'Jakarta', live: false, note: 'Opening soon' }, { name: 'Surabaya', live: false, note: 'Opening soon' }]
  },
  {
    country: 'Vietnam', flag: '🇻🇳', currency: 'VND', label: 'Vietnam',
    cities: [{ name: 'Ho Chi Minh City', live: false, note: 'Opening soon' }, { name: 'Hanoi', live: false, note: 'Opening soon' }]
  },
  {
    country: 'Philippines', flag: '🇵🇭', currency: 'PHP', label: 'Philippines',
    cities: [{ name: 'Manila', live: false, note: 'Opening soon' }, { name: 'Cebu City', live: false, note: 'Opening soon' }]
  }
];

export const countries = Object.fromEntries(markets.map(m => [m.country, m.cities.map(c => c.name)]));
export const cities = markets.flatMap(m => m.cities.map(c => c.name));
export const marketFor = country => markets.find(m => m.country === country) || markets[0];
export const cityOptions = country => marketFor(country).cities;
export const isMarketLive = (country, city) => !!marketFor(country).cities.find(c => c.name === city)?.live;
export const flagFor = country => marketFor(country).flag;
export const industries = ['cafe','restaurant','dentist','tuition centre','salon','repair shop','clinic','law firm','gym','plumber'];
export const languages = ['English','Bahasa Malaysia','中文'];
export const currencies = ['MYR','SGD','IDR','THB','PHP','VND'];

export function timeAgo(value) {
  if (!value) return 'Not scanned yet';
  const diff = Math.max(0,Date.now()-new Date(value.replace(' ','T')+'Z').getTime());
  const hours = Math.floor(diff/3600000);
  if (hours < 1) return 'Just now'; if (hours < 24) return `${hours}h ago`; return `${Math.floor(hours/24)}d ago`;
}
