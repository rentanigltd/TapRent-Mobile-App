/**
 * Third-party Location API Service for Nigerian States, Cities, and LGAs
 * Uses reliable public endpoints with built-in offline fallbacks.
 */

const STATES_API_URL = 'https://nga-states-lga.onrender.com/fetch';
const LGA_API_URL = 'https://nga-states-lga.onrender.com/?state=';

// Comprehensive static fallback map for resilience
const FALLBACK_NIGERIA_LOCATIONS: Record<string, string[]> = {
  Lagos: [
    'Agege', 'Ajeromi-Ifelodun', 'Alimosho', 'Amuwo-Odofin', 'Apapa', 'Badagry',
    'Epe', 'Eti-Osa', 'Ibeju-Lekki', 'Ifako-Ijaiye', 'Ikeja', 'Ikorodu', 'Kosofe',
    'Lagos Island', 'Lagos Mainland', 'Mushin', 'Ojo', 'Oshodi-Isolo', 'Shomolu', 'Surulere'
  ],
  Oyo: [
    'Afijio', 'Akinyele', 'Atiba', 'Atisbo', 'Egbeda', 'Ibadan North', 'Ibadan North-East',
    'Ibadan North-West', 'Ibadan South-East', 'Ibadan South-West', 'Ibarapa Central',
    'Ibarapa East', 'Ibarapa North', 'Ido', 'Irepo', 'Iseyin', 'Itesiwaju', 'Iwajowa',
    'Ogbomosho North', 'Ogbomosho South', 'Oyo East', 'Oyo West', 'Saki East', 'Saki West'
  ],
  FCT: ['Abaji', 'Bwari', 'Gwagwalada', 'Kuje', 'Kwali', 'Municipal Area Council (AMAC)'],
  Ogun: ['Abeokuta North', 'Abeokuta South', 'Ado-Odo/Ota', 'Ewekoro', 'Ifo', 'Ijebu North', 'Ijebu Ode', 'Sagamu'],
  Rivers: ['Abua/Odual', 'Ahoada East', 'Ahoada West', 'Akuku-Toru', 'Andoni', 'Asari-Toru', 'Bonny', 'Obio/Akpor', 'Port Harcourt'],
  Edo: ['Akoko-Edo', 'Egor', 'Esan Central', 'Esan North-East', 'Esan South-East', 'Esan West', 'Etsako Central', 'Etsako East', 'Etsako West', 'Igueben', 'Ikpoba-Okha', 'Oredo', 'Orhionmwon', 'Ovia North-East', 'Ovia South-West', 'Owan East', 'Owan West', 'Uhunmwonde'],
  Enugu: ['Aninri', 'Awgu', 'Enugu East', 'Enugu North', 'Enugu South', 'Ezeagu', 'Igbo Etiti', 'Igbo Eze North', 'Igbo Eze South', 'Isi Uzo', 'Nkanu East', 'Nkanu West', 'Nsukka', 'Oji River', 'Udenu', 'Udi', 'Uzo Uwani'],
  Kano: ['Dala', 'Fagge', 'Gwale', 'Kano Municipal', 'Kumbotso', 'Nasarawa', 'Tarauni'],
};

export const fetchNigeriaStates = async (): Promise<string[]> => {
  try {
    const response = await fetch(STATES_API_URL);
    if (!response.ok) throw new Error('Failed to fetch states from primary API');
    const data = await response.json();
    if (Array.isArray(data) && data.length > 0) {
      return data;
    }
    return Object.keys(FALLBACK_NIGERIA_LOCATIONS);
  } catch (error) {
    console.warn('Location API error, utilizing fallback states list:', error);
    return Object.keys(FALLBACK_NIGERIA_LOCATIONS);
  }
};

export const fetchStateLgas = async (stateName: string): Promise<string[]> => {
  if (!stateName) return [];
  const cleanState = stateName.replace(/\s+State$/i, '').trim();

  try {
    const response = await fetch(`${LGA_API_URL}${encodeURIComponent(cleanState)}`);
    if (!response.ok) throw new Error('Failed to fetch LGAs');
    const data = await response.json();
    if (Array.isArray(data) && data.length > 0) {
      return data;
    }
    return FALLBACK_NIGERIA_LOCATIONS[cleanState] || [];
  } catch (error) {
    console.warn(`Location API error for ${cleanState}, utilizing fallback LGAs:`, error);
    return FALLBACK_NIGERIA_LOCATIONS[cleanState] || [];
  }
};
