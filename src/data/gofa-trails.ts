import type { BilingualText } from './gofa-destinations'

export interface GofaTrailCorridor {
  id: string
  slug: string
  name: BilingualText
  summary: BilingualText
  mode: 'trekking' | 'overland_4x4' | 'cultural_walk'
  distanceKm: number
  ascentMeters: number
  minElevationMeters: number
  maxElevationMeters: number
  durationLabel: BilingualText
  color: string
  waypoints: Array<{
    name: BilingualText
    lat: number
    lng: number
    elevationMeters: number
  }>
}

export const GOFA_TRAIL_CORRIDORS: GofaTrailCorridor[] = [
  {
    id: 'sawla-bulki-cloud-ridge-trek',
    slug: 'sawla-to-bulki-cloud-ridge-corridor',
    name: {
      en: 'Sawla → Royal Hilltop → Bulki Cloud Forest Ridge Trail',
      am: 'ከሳውላ → የነገሥታት ተራራ → የቡልቂ ጭጋጋማ ደን የእግር ጉዞ መስመር',
    },
    summary: {
      en: 'Ascends over 1,000 vertical meters from Sawla through ancient Kawo royal hilltop groves into the 2,540m bamboo and enset cloud ridges of Bulki (Gezei Gofa).',
      am: 'ከሳውላ ተነስቶ በቀድሞ ነገሥታት ታሪካዊ ተራሮች በኩል ከ1,000 ሜትር በላይ ከፍታ በመውጣት ወደ ቡልቂ (ገዜ ጎፋ) የቀርከሃ እና የእንሰት ደጋማ ደኖች የሚወስድ መስመር።',
    },
    mode: 'trekking',
    distanceKm: 24.5,
    ascentMeters: 1080,
    minElevationMeters: 1520,
    maxElevationMeters: 2540,
    durationLabel: {
      en: 'Full-Day Trek (6–7 hrs) or 45-min 4x4 + Ridge Hike',
      am: 'የሙሉ ቀን የእግር ጉዞ (6–7 ሰዓት) ወይም የ45 ደቂቃ የመኪና ጉዞ',
    },
    color: '#1B5E3F',
    waypoints: [
      {
        name: { en: 'Sawla Market Gateway', am: 'የሳውላ ገበያ መነሻ' },
        lat: 6.2994,
        lng: 36.8852,
        elevationMeters: 1520,
      },
      {
        name: { en: 'Demba Gofa Escarpment Saddle', am: 'የደምባ ጎፋ ተራራ መሸጋገሪያ' },
        lat: 6.2745,
        lng: 36.869,
        elevationMeters: 1960,
      },
      {
        name: { en: 'Ancient Gofa Royal Hilltop Grove', am: 'የጎፋ ነገሥታት ታሪካዊ ተራራ' },
        lat: 6.252,
        lng: 36.854,
        elevationMeters: 2380,
      },
      {
        name: { en: 'Bulki Cloud Forest Summit Ridge', am: 'የቡልቂ ጭጋጋማ ተራራ ጫፍ' },
        lat: 6.2167,
        lng: 36.8333,
        elevationMeters: 2540,
      },
    ],
  },
  {
    id: 'bulki-oyda-cultural-terrace-circuit',
    slug: 'bulki-to-oyda-cultural-terrace-circuit',
    name: {
      en: 'Bulki → Oyda Cultural Villages & Terraced Escarpment Traverse',
      am: 'ከቡልቂ → የኦይዳ ባህላዊ መንደሮች እና የእርከን ተራሮች መስመር',
    },
    summary: {
      en: 'Connects the high bamboo ridges of Gezei Gofa with the sculpted hillside terraces and polyphonic music villages of Oyda Woreda.',
      am: 'የገዜ ጎፋ ከፍተኛ የቀርከሃ ተራሮችን ከኦይዳ ወረዳ ባህላዊ መንደሮች እና የተራራ እርከኖች ጋር የሚያገናኝ ውብ መስመር።',
    },
    mode: 'cultural_walk',
    distanceKm: 19.0,
    ascentMeters: 420,
    minElevationMeters: 1950,
    maxElevationMeters: 2540,
    durationLabel: {
      en: '5–6 hrs Guided Village-to-Village Walk',
      am: 'ከ5–6 ሰዓት በአስጎብኚ የሚመራ የመንደር ለመንደር ጉዞ',
    },
    color: '#B45309',
    waypoints: [
      {
        name: { en: 'Bulki Highland Center', am: 'የቡልቂ ደጋማ ማዕከል' },
        lat: 6.2167,
        lng: 36.8333,
        elevationMeters: 2540,
      },
      {
        name: { en: 'Southern Watershed Pass', am: 'ደቡባዊ የተራራ መሸጋገሪያ' },
        lat: 6.158,
        lng: 36.809,
        elevationMeters: 2210,
      },
      {
        name: { en: 'Oyda Cultural Terraces', am: 'የኦይዳ ባህላዊ የእርከን መንደር' },
        lat: 6.095,
        lng: 36.785,
        elevationMeters: 1950,
      },
    ],
  },
  {
    id: 'sawla-maze-savanna-overland-corridor',
    slug: 'sawla-to-maze-savanna-wildlife-corridor',
    name: {
      en: 'Sawla → Zala → Maze Valley Wildlife & Thermal Springs 4x4 Route',
      am: 'ከሳውላ → ዛላ → የማዜ ሸለቆ የዱር እንስሳት እና ፍልውሃ የ4x4 መስመር',
    },
    summary: {
      en: 'Descends east from Sawla across the Zala and Uba Debretsehay plains into the Maze River savanna corridor, home to endemic Swayne’s hartebeest.',
      am: 'ከሳውላ ወደ ምሥራቅ በዛላ እና ኡባ ደብረፀሐይ በኩል ወደ ማዜ ወንዝ የሳቫና መስክ እና የስዌይን ቆርኬ መገኛ የሚወርድ የ4x4 መስመር።',
    },
    mode: 'overland_4x4',
    distanceKm: 48.0,
    ascentMeters: 180,
    minElevationMeters: 1050,
    maxElevationMeters: 1520,
    durationLabel: {
      en: '1.5 hrs Overland 4x4 Drive + Savanna Walk',
      am: 'የ1 ሰዓት ተኩል የ4x4 መኪና ጉዞ እና የሳቫና ጉብኝት',
    },
    color: '#7C2D12',
    waypoints: [
      {
        name: { en: 'Sawla Eastern Junction', am: 'የሳውላ ምሥራቃዊ መውጫ' },
        lat: 6.2994,
        lng: 36.8852,
        elevationMeters: 1520,
      },
      {
        name: { en: 'Galma / Zala Savanna Overlook', am: 'የጋልማ / ዛላ ሳቫና መመልከቻ' },
        lat: 6.241,
        lng: 37.025,
        elevationMeters: 1240,
      },
      {
        name: { en: 'Maze Valley Wildlife Corridor', am: 'የማዜ ሸለቆ የዱር እንስሳት መስመር' },
        lat: 6.185,
        lng: 37.145,
        elevationMeters: 1050,
      },
    ],
  },
  {
    id: 'sawla-melo-koza-omo-escarpment-expedition',
    slug: 'sawla-to-melo-koza-omo-gorge-expedition',
    name: {
      en: 'Sawla → Laha (Melo Koza) Forest Coffee & Omo Gorge Rim Expedition',
      am: 'ከሳውላ → ላሃ (መሎ ኮዛ) የደን ቡና እና የኦሞ ሸለቆ ጠርዝ ጉዞ',
    },
    summary: {
      en: 'Follows northwestern highland ridges from Sawla to Laha and the dramatic cliffs overlooking the middle Omo River canyon and shade-coffee forests.',
      am: 'ከሳውላ በሰሜን ምዕራብ ተራሮች በኩል ወደ ላሃ፣ የተፈጥሮ የደን ቡና ማሳዎች እና የኦሞ ወንዝ ሸለቆ መመልከቻ የሚወስድ መስመር።',
    },
    mode: 'overland_4x4',
    distanceKm: 64.0,
    ascentMeters: 920,
    minElevationMeters: 1520,
    maxElevationMeters: 2180,
    durationLabel: {
      en: '2.5 hrs 4x4 Expedition from Sawla',
      am: 'ከሳውላ የ2 ሰዓት ተኩል የ4x4 መኪና ጉዞ',
    },
    color: '#0F172A',
    waypoints: [
      {
        name: { en: 'Sawla Northwest Hub', am: 'የሳውላ ሰሜን ምዕራብ መነሻ' },
        lat: 6.2994,
        lng: 36.8852,
        elevationMeters: 1520,
      },
      {
        name: { en: 'Mid-Highland Coffee Belt Pass', am: 'የደን ቡና መስመር ማቋረጫ' },
        lat: 6.382,
        lng: 36.748,
        elevationMeters: 1890,
      },
      {
        name: { en: 'Melo Koza (Laha) Omo Gorge Overlook', am: 'የመሎ ኮዛ (ላሃ) የኦሞ ሸለቆ መመልከቻ' },
        lat: 6.465,
        lng: 36.612,
        elevationMeters: 2180,
      },
    ],
  },
]

export function buildTrailGeoJsonFeatureCollection() {
  return {
    type: 'FeatureCollection' as const,
    features: GOFA_TRAIL_CORRIDORS.map((trail) => ({
      type: 'Feature' as const,
      properties: {
        id: trail.id,
        slug: trail.slug,
        nameEn: trail.name.en,
        nameAm: trail.name.am,
        mode: trail.mode,
        distanceKm: trail.distanceKm,
        color: trail.color,
      },
      geometry: {
        type: 'LineString' as const,
        coordinates: trail.waypoints.map((wp) => [wp.lng, wp.lat]),
      },
    })),
  }
}

export function buildTrailGpxXml(trail: GofaTrailCorridor): string {
  const trkpts = trail.waypoints
    .map(
      (wp) =>
        `      <trkpt lat="${wp.lat.toFixed(5)}" lon="${wp.lng.toFixed(5)}"><ele>${wp.elevationMeters}</ele><name>${wp.name.en}</name></trkpt>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="VisitGofa.com — Official Gofa Zone Tourism Platform" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${trail.name.en}</name>
    <desc>${trail.summary.en}</desc>
  </metadata>
  <trk>
    <name>${trail.name.en}</name>
    <type>${trail.mode}</type>
    <trkseg>
${trkpts}
    </trkseg>
  </trk>
</gpx>`
}
