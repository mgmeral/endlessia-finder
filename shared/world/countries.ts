/**
 * Country of a real place, as ISO 3166-1 alpha-2 codes, read from the last part of its Google Maps
 * query ("Galata Kulesi, Beyoğlu, İstanbul" → TR). The client turns the code into a localized name
 * (Intl.DisplayNames) and a small flag. Places on a border get two codes; places whose country is
 * disputed (Jerusalem, the Korean DMZ) get none, so the card simply shows no country.
 */
import type { Landmark } from './landmarks';

/** Turkish provinces used as the last part of Turkish map queries. */
const TR_PROVINCES = [
  'Amasya', 'Ankara', 'Antalya', 'Ağrı', 'Bartın', 'Batman', 'Burdur', 'Bursa', 'Denizli', 'Edirne', 'Erzurum', 'Gaziantep',
  'Karabük', 'Kars', 'Konya', 'Mardin', 'Muğla', 'Nevşehir', 'Rize', 'Sivas', 'Trabzon', 'Van', 'Çanakkale', 'Çorum',
  'İstanbul', 'İzmir', 'Şanlıurfa', 'Turkey', 'Eskişehir', 'Aksaray', 'Kayseri', 'Diyarbakır', 'Mersin', 'Aydın', 'Balıkesir', 'Bolu',
];

const BY_NAME: Record<string, string[]> = {
  Algeria: ['DZ'], Antarctica: ['AQ'], 'Antigua Guatemala': ['GT'], Argentina: ['AR'], Armenia: ['AM'], Australia: ['AU'],
  'Western Australia': ['AU'], Austria: ['AT'], Azerbaijan: ['AZ'], Bahamas: ['BS'], Belgium: ['BE'], Belize: ['BZ'], Bhutan: ['BT'],
  Bolivia: ['BO'], 'Bosnia and Herzegovina': ['BA'], Botswana: ['BW'], Brazil: ['BR'], Brunei: ['BN'], Budapest: ['HU'],
  'Buenos Aires': ['AR'], Bulgaria: ['BG'], Cambodia: ['KH'], Canada: ['CA'], Chile: ['CL'], China: ['CN'], Tibet: ['CN'],
  Colombia: ['CO'], 'Costa Rica': ['CR'], Croatia: ['HR'], Cuba: ['CU'], Czechia: ['CZ'], Denmark: ['DK'], Ecuador: ['EC'],
  Egypt: ['EG'], Estonia: ['EE'], Ethiopia: ['ET'], Finland: ['FI'], France: ['FR'], 'French Polynesia': ['PF'], Georgia: ['GE'],
  Germany: ['DE'], Ghana: ['GH'], Greece: ['GR'], Guatemala: ['GT'], 'Hong Kong': ['HK'], Hungary: ['HU'], Iceland: ['IS'],
  India: ['IN'], Indonesia: ['ID'], Iran: ['IR'], Iraq: ['IQ'], Ireland: ['IE'], Italy: ['IT'], 'Vatican City': ['VA'], Japan: ['JP'],
  Jordan: ['JO'], Kazakhstan: ['KZ'], Kenya: ['KE'], Laos: ['LA'], Lebanon: ['LB'], Macau: ['MO'], Madagascar: ['MG'], Malaysia: ['MY'],
  Maldives: ['MV'], Mali: ['ML'], Malta: ['MT'], Mexico: ['MX'], 'Mexico City': ['MX'], Micronesia: ['FM'], Monaco: ['MC'],
  Mongolia: ['MN'], Montenegro: ['ME'], Morocco: ['MA'], Myanmar: ['MM'], Namibia: ['NA'], Nepal: ['NP'], Netherlands: ['NL'],
  'New Zealand': ['NZ'], 'North Korea': ['KP'], 'North Macedonia': ['MK'], 'Northern Ireland': ['GB'], Norway: ['NO'], Oman: ['OM'],
  Pakistan: ['PK'], Panama: ['PA'], Peru: ['PE'], Philippines: ['PH'], Poland: ['PL'], Portugal: ['PT'], 'Puerto Rico': ['PR'],
  Qatar: ['QA'], Romania: ['RO'], Russia: ['RU'], 'Saudi Arabia': ['SA'], Scotland: ['GB'], Senegal: ['SN'], Seychelles: ['SC'],
  Singapore: ['SG'], Slovenia: ['SI'], 'South Africa': ['ZA'], 'South Korea': ['KR'], Spain: ['ES'], 'Sri Lanka': ['LK'],
  Sweden: ['SE'], Switzerland: ['CH'], Syria: ['SY'], Taiwan: ['TW'], Tanzania: ['TZ'], Thailand: ['TH'], Tunisia: ['TN'],
  Turkmenistan: ['TM'], UAE: ['AE'], UK: ['GB'], USA: ['US'], Ukraine: ['UA'], Uzbekistan: ['UZ'], Venezuela: ['VE'],
  Vietnam: ['VN'], Yemen: ['YE'], 'Zambia/Zimbabwe': ['ZM', 'ZW'], Zimbabwe: ['ZW'],
  // disputed or shared: no country shown
  Jerusalem: [], Korea: [], 'Arctic Ocean': [],
  Slovakia: ['SK'], Lithuania: ['LT'], Cyprus: ['CY'], Serbia: ['RS'], Albania: ['AL'], Greenland: ['GL'], 'San Marino': ['SM'],
  Gibraltar: ['GI'], Israel: ['IL'], Palestine: ['PS'], Libya: ['LY'], Sudan: ['SD'], Uganda: ['UG'], 'Burkina Faso': ['BF'],
  Mauritania: ['MR'], 'Ivory Coast': ['CI'], Afghanistan: ['AF'], Kyrgyzstan: ['KG'], Honduras: ['HN'], Jamaica: ['JM'],
  'Curaçao': ['CW'], Samoa: ['WS'], Palau: ['PW'],
};
for (const p of TR_PROVINCES) BY_NAME[p] = ['TR'];

/** ISO country codes of a place ([] when unknown or disputed). */
export function countryOf(l: Pick<Landmark, 'maps'> & { cc?: string[] }): string[] {
  if (l.cc) return l.cc;
  const last = l.maps.split(',').pop()!.trim();
  return BY_NAME[last] ?? [];
}

