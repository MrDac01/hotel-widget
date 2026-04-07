import { Hotel } from './hotelModel'

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function formatRuDate(date) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function computeStars(starCount, rng) {
  const isHalf = rng() > 0.82 && starCount < 5;
  return '★'.repeat(Math.max(0, Math.floor(starCount))) + (isHalf ? '½' : '');
}

const MOCK_IMAGE_URL =
  'https://content.coral.ru/resize/576x522/media/image/1/55032/638507601871922659.jpg';

const MOCK_URL = 'https://www.coral.ru/hotels/turkey/eftalia-blue-alanya/?qp=3mXCNsoTYgYvGGFvTswFg6eLdeqOTTVZsbZ9mXt0qRipKHq8R8%2fzv7%2b2GXXFJEQuKmssjomFTJQIYOX330nQXzTj6QbQF0EiWY%2bNBEB%2bXQkTqriFMFMDatsJU8kTiU2kHKzmFAaL2LczewF0IwfZzqVQdWWi%2bWsKzm7%2b2JCC2D6MzPWsKR05cue4I439L5cXlpVwjUuBHTo1SSXZ0PX%2f6PSNCaMtP74TFyhPJsUvy645d%2bIOR52Er3kdOfOcrDzQ4eLmnd8c6PSzYJSFW8UjwmDbaONs38TaiLIF3thupmxKmw9o2I4T%2feGBTKCBTnFA6SSulBp2clHjawpd3WMfZ8KgP9foCsZijRY0GMyWsBXAo76MYCCCu2SbUDwjbHXodwfZjWLWyzeoTVWamjjXyMgvpPXbKLWZnVlKqG2X%2fUgkebfCWVHdZLn6dzY5kYJdP6bd5NorAMDbsgKgEVnHJA%3d%3d&p=1';

export function generateMockHotels(totalCount = 1000) {
  const countries = [
    {
      id: 'turkey',
      label: 'Турция',
      regions: [
        { label: 'Турция, Аланья (Alanya)', slug: 'alanya' },
        { label: 'Турция, Сиде (Side)', slug: 'side' },
        { label: 'Турция, Белек (Belek)', slug: 'belek' },
      ],
    },
    {
      id: 'egypt',
      label: 'Египет',
      regions: [
        { label: 'Египет, Хургада', slug: 'hurgada' },
        { label: 'Египет, Шарм-эль-Шейх', slug: 'sharm-el-sheikh' },
      ],
    },
  ];

  const hotelNamePartsA = [
    'EFTALIA',
    'BARUT',
    'MARVIDA',
    'REGNUM',
    'MAX ROYAL',
    'RIXOS',
    'JW',
    'SUNRISE',
    'ROYAL',
    'GRAND',
  ];
  const hotelNamePartsB = [
    'BLUE',
    'SUITES',
    'FAMILY ECO',
    'CARYA',
    'ROYAL PALACE',
    'PREMIUM',
    'RESORT',
    'HORIZON',
    'PALACE',
    'OCEAN',
  ];

  const mealTypes = [
    'Ультра Все Включено',
    'Все Включено',
    'Завтраки',
    'Питание без питания',
    'Полный пансион',
  ];

  const departureCities = [
    'Москва',
    'Санкт-Петербург',
    'Казань',
    'Екатеринбург',
    'Новосибирск',
  ];

  const tourTypes = ['Элит', 'Семейный', 'Стандартный'];

  const out = [];
  for (let i = 0; i < totalCount; i++) {
    const rng = mulberry32(i + 12345);

    const country = rng() > 0.72 ? countries[1] : countries[0];
    const region = country.regions[Math.floor(rng() * country.regions.length)];

    const nameA = hotelNamePartsA[Math.floor(rng() * hotelNamePartsA.length)];
    const nameB = hotelNamePartsB[Math.floor(rng() * hotelNamePartsB.length)];
    const hotelName = `${nameA} ${nameB}`;

    const starsInt = 3 + Math.floor(rng() * 3); // 3..5
    const starsText = computeStars(starsInt, rng);

    const nights = 4 + Math.floor(rng() * 9); // 4..12
    const addDays = Math.floor(rng() * 20);

    const date = new Date(Date.UTC(2026, 3, 1));
    date.setUTCDate(date.getUTCDate() + addDays);

    const departureCity = departureCities[Math.floor(rng() * departureCities.length)];
    const departureDate = formatRuDate(date);

    const mealType = mealTypes[Math.floor(rng() * mealTypes.length)];
    const tourType = tourTypes[Math.floor(rng() * tourTypes.length)];

    const totalPrice = Math.round(70000 + rng() * 60000);
    const flightPrice = Math.round(12000 + rng() * 24000);
    const hotelOnlyPrice = Math.max(25000, totalPrice - flightPrice);

    const cashback = Math.round(hotelOnlyPrice * (0.03 + rng() * 0.05));

    out.push(
      Hotel.fromMock({
        id: `mock-${i + 1}`,
        hotelName,
        countryId: country.id,
        region: region.label,
        starsText,
        nights,
        mealType,
        tourType,
        isRecommended: rng() > 0.78,
        isExclusive: rng() > 0.86,
        departureCity,
        departureDate,
        totalPrice,
        hotelOnlyPrice,
        cashback,
        imageUrl: MOCK_IMAGE_URL,
        url: MOCK_URL,
      })
    );
  }

  return out;
}

