import type { GameLogEntry, PlayerBoxScore, TeamStatRow } from "./schema";

function hoursFromNow(h: number): Date {
  return new Date(Date.now() + h * 3600 * 1000);
}

function makeLog(opponents: string[], vals: number[], secs: number[], label: string): GameLogEntry[] {
  const days = ["Dec 11", "Dec 13", "Dec 15", "Dec 17", "Dec 19", "Dec 21", "Dec 23", "Dec 25"];
  return opponents.map((opponent, idx) => ({
    date: days[idx] ?? `G${idx + 1}`,
    opponent,
    value: vals[idx] ?? 0,
    secondary: secs[idx] ?? 0,
    label,
  }));
}

const simpleStats = (rows: Array<[string, number, number, string?]>): TeamStatRow[] =>
  rows.map(([label, h, a, s]) => ({
    label,
    home: s ? `${h}${s}` : String(h),
    away: s ? `${a}${s}` : String(a),
    homeNum: h,
    awayNum: a,
    ...(s ? { suffix: s } : {}),
  }));

const box = (
  playerId: string, name: string, number: string, position: string, minutes: string,
  primary: string, secondary: string, tertiary: string, extra: string,
  primaryLabel: string, secondaryLabel: string, tertiaryLabel: string, extraLabel: string
): PlayerBoxScore => ({
  playerId, name, number, position, minutes, primary, secondary, tertiary, extra,
  primaryLabel, secondaryLabel, tertiaryLabel, extraLabel, isStarter: true,
});

export const MORE_LEAGUES = [
  {
    id: "pkl",
    name: "Pro Kabaddi League",
    shortName: "Kabaddi",
    sport: "kabaddi",
    season: "2026",
    logoColor: "#F97316",
    standingsUnit: "pts",
    periodLabel: "Half",
    totalPeriods: 2,
  },
  {
    id: "vnl",
    name: "Volleyball Nations League",
    shortName: "Volleyball",
    sport: "volleyball",
    season: "2026",
    logoColor: "#0EA5E9",
    standingsUnit: "pts",
    periodLabel: "Set",
    totalPeriods: 5,
  },
  {
    id: "bwf",
    name: "BWF World Tour Badminton",
    shortName: "Badminton",
    sport: "badminton",
    season: "2026",
    logoColor: "#14B8A6",
    standingsUnit: "pts",
    periodLabel: "Game",
    totalPeriods: 3,
  },
  {
    id: "wtt",
    name: "World Table Tennis Tour",
    shortName: "Table Tennis",
    sport: "table_tennis",
    season: "2026",
    logoColor: "#EC4899",
    standingsUnit: "pts",
    periodLabel: "Game",
    totalPeriods: 5,
  },
  {
    id: "rugby",
    name: "International Rugby Championship",
    shortName: "Rugby",
    sport: "rugby",
    season: "2026",
    logoColor: "#16A34A",
    standingsUnit: "pts",
    periodLabel: "Half",
    totalPeriods: 2,
  },
  {
    id: "fih",
    name: "FIH Field Hockey Pro League",
    shortName: "Field Hockey",
    sport: "field_hockey",
    season: "2026",
    logoColor: "#6366F1",
    standingsUnit: "pts",
    periodLabel: "Q",
    totalPeriods: 4,
  },
];

export const MORE_TEAMS = [
  // Kabaddi — PKL (6 teams)
  { id: "pkl-pun", leagueId: "pkl", externalId: null, name: "Puneri Paltan", city: "Pune", abbreviation: "PUN", conference: "PKL Table", division: "Kabaddi", primaryColor: "#F97316", secondaryColor: "#1E293B", logoUrl: null, venue: "Shree Shiv Chhatrapati", wins: 15, losses: 2, ties: 2, points: 86, pct: 0.842, homeRecord: "8-1-0", awayRecord: "7-1-2", last10: "8-1-1", streak: "W5", goalDiff: 124, rank: 1, playoffNote: "Semis" },
  { id: "pkl-pat", leagueId: "pkl", externalId: null, name: "Patna Pirates", city: "Patna", abbreviation: "PAT", conference: "PKL Table", division: "Kabaddi", primaryColor: "#15803D", secondaryColor: "#FACC15", logoUrl: null, venue: "Patliputra Sports", wins: 13, losses: 4, ties: 2, points: 75, pct: 0.737, homeRecord: "7-1-1", awayRecord: "6-3-1", last10: "7-2-1", streak: "W3", goalDiff: 82, rank: 2, playoffNote: "Semis" },
  { id: "pkl-jai", leagueId: "pkl", externalId: null, name: "Pink Panthers", city: "Jaipur", abbreviation: "JAI", conference: "PKL Table", division: "Kabaddi", primaryColor: "#EC4899", secondaryColor: "#1E3A8A", logoUrl: null, venue: "Sawai Mansingh Indoor", wins: 12, losses: 5, ties: 2, points: 71, pct: 0.684, homeRecord: "7-2-0", awayRecord: "5-3-2", last10: "6-3-1", streak: "W2", goalDiff: 61, rank: 3, playoffNote: "Playoffs" },
  { id: "pkl-mum", leagueId: "pkl", externalId: null, name: "U Mumba", city: "Mumbai", abbreviation: "MUM", conference: "PKL Table", division: "Kabaddi", primaryColor: "#F59E0B", secondaryColor: "#000000", logoUrl: null, venue: "NSCI Dome", wins: 10, losses: 7, ties: 2, points: 62, pct: 0.579, homeRecord: "6-2-1", awayRecord: "4-5-1", last10: "5-4-1", streak: "W1", goalDiff: 18, rank: 4, playoffNote: "Playoffs" },
  { id: "pkl-blr", leagueId: "pkl", externalId: null, name: "Bengaluru Bulls", city: "Bengaluru", abbreviation: "BLR", conference: "PKL Table", division: "Kabaddi", primaryColor: "#DC2626", secondaryColor: "#000000", logoUrl: null, venue: "Kanteerava Indoor", wins: 8, losses: 9, ties: 2, points: 51, pct: 0.474, homeRecord: "5-3-1", awayRecord: "3-6-1", last10: "4-5-1", streak: "L1", goalDiff: -14, rank: 5, playoffNote: null },
  { id: "pkl-tel", leagueId: "pkl", externalId: null, name: "Telugu Titans", city: "Hyderabad", abbreviation: "TEL", conference: "PKL Table", division: "Kabaddi", primaryColor: "#EAB308", secondaryColor: "#1E293B", logoUrl: null, venue: "Gachibowli Indoor", wins: 7, losses: 10, ties: 2, points: 46, pct: 0.421, homeRecord: "4-4-1", awayRecord: "3-6-1", last10: "4-6", streak: "L2", goalDiff: -28, rank: 6, playoffNote: null },

  // Volleyball — VNL (6 teams)
  { id: "vnl-pol", leagueId: "vnl", externalId: null, name: "Poland", city: "Warsaw", abbreviation: "POL", conference: "VNL Table", division: "Men's", primaryColor: "#DC2626", secondaryColor: "#FFFFFF", logoUrl: null, venue: "Ergo Arena", wins: 10, losses: 2, ties: 0, points: 30, pct: 0.833, homeRecord: "6-0", awayRecord: "4-2", last10: "8-2", streak: "W4", goalDiff: 22, rank: 1, playoffNote: "Finals" },
  { id: "vnl-ita", leagueId: "vnl", externalId: null, name: "Italy", city: "Rome", abbreviation: "ITA", conference: "VNL Table", division: "Men's", primaryColor: "#2563EB", secondaryColor: "#FFFFFF", logoUrl: null, venue: "PalaLottomatica", wins: 9, losses: 3, ties: 0, points: 27, pct: 0.75, homeRecord: "5-1", awayRecord: "4-2", last10: "7-3", streak: "W3", goalDiff: 18, rank: 2, playoffNote: "Finals" },
  { id: "vnl-jpn", leagueId: "vnl", externalId: null, name: "Japan", city: "Tokyo", abbreviation: "JPN", conference: "VNL Table", division: "Men's", primaryColor: "#E11D48", secondaryColor: "#0F172A", logoUrl: null, venue: "Ariake Arena", wins: 9, losses: 3, ties: 0, points: 26, pct: 0.75, homeRecord: "5-1", awayRecord: "4-2", last10: "8-2", streak: "W2", goalDiff: 15, rank: 3, playoffNote: "Finals" },
  { id: "vnl-bra", leagueId: "vnl", externalId: null, name: "Brazil", city: "Rio de Janeiro", abbreviation: "BRA", conference: "VNL Table", division: "Men's", primaryColor: "#FACC15", secondaryColor: "#15803D", logoUrl: null, venue: "Maracanazinho", wins: 8, losses: 4, ties: 0, points: 24, pct: 0.667, homeRecord: "4-2", awayRecord: "4-2", last10: "6-4", streak: "W1", goalDiff: 10, rank: 4, playoffNote: "Finals" },
  { id: "vnl-usa", leagueId: "vnl", externalId: null, name: "USA", city: "Anaheim", abbreviation: "USA", conference: "VNL Table", division: "Men's", primaryColor: "#1D4ED8", secondaryColor: "#EF4444", logoUrl: null, venue: "Honda Center", wins: 7, losses: 5, ties: 0, points: 21, pct: 0.583, homeRecord: "4-2", awayRecord: "3-3", last10: "6-4", streak: "L1", goalDiff: 5, rank: 5, playoffNote: "Finals" },
  { id: "vnl-fra", leagueId: "vnl", externalId: null, name: "France", city: "Paris", abbreviation: "FRA", conference: "VNL Table", division: "Men's", primaryColor: "#1E40AF", secondaryColor: "#FFFFFF", logoUrl: null, venue: "South Paris Arena", wins: 7, losses: 5, ties: 0, points: 20, pct: 0.583, homeRecord: "4-2", awayRecord: "3-3", last10: "5-5", streak: "W2", goalDiff: 4, rank: 6, playoffNote: "Finals" },

  // Badminton — BWF (4 top stars)
  { id: "bwf-axe", leagueId: "bwf", externalId: null, name: "Viktor Axelsen", city: "Denmark", abbreviation: "AXE", conference: "BWF Rankings", division: "Singles", primaryColor: "#DC2626", secondaryColor: "#FFFFFF", logoUrl: null, venue: "Royal Arena", wins: 48, losses: 6, ties: 0, points: 96400, pct: 0.889, homeRecord: "25-2", awayRecord: "23-4", last10: "9-1", streak: "W6", goalDiff: 74, rank: 1, playoffNote: "#1 Seed" },
  { id: "bwf-shi", leagueId: "bwf", externalId: null, name: "Shi Yuqi", city: "China", abbreviation: "SHI", conference: "BWF Rankings", division: "Singles", primaryColor: "#B91C1C", secondaryColor: "#FACC15", logoUrl: null, venue: "Shenzhen Bay", wins: 44, losses: 8, ties: 0, points: 92800, pct: 0.846, homeRecord: "24-3", awayRecord: "20-5", last10: "8-2", streak: "W4", goalDiff: 62, rank: 2, playoffNote: "#2 Seed" },
  { id: "bwf-sen", leagueId: "bwf", externalId: null, name: "Lakshya Sen", city: "India", abbreviation: "SEN", conference: "BWF Rankings", division: "Singles", primaryColor: "#0EA5E9", secondaryColor: "#F97316", logoUrl: null, venue: "KD Jadhav Indoor", wins: 39, losses: 12, ties: 0, points: 79200, pct: 0.765, homeRecord: "21-5", awayRecord: "18-7", last10: "7-3", streak: "W3", goalDiff: 41, rank: 3, playoffNote: "Top 8" },
  { id: "bwf-ant", leagueId: "bwf", externalId: null, name: "Anders Antonsen", city: "Denmark", abbreviation: "ANT", conference: "BWF Rankings", division: "Singles", primaryColor: "#991B1B", secondaryColor: "#FFFFFF", logoUrl: null, venue: "Jyske Bank Arena", wins: 37, losses: 14, ties: 0, points: 76100, pct: 0.725, homeRecord: "20-6", awayRecord: "17-8", last10: "6-4", streak: "W1", goalDiff: 34, rank: 4, playoffNote: "Top 8" },

  // Table Tennis — WTT (4 top stars)
  { id: "wtt-wcq", leagueId: "wtt", externalId: null, name: "Wang Chuqin", city: "China", abbreviation: "WCQ", conference: "WTT Rankings", division: "Singles", primaryColor: "#DC2626", secondaryColor: "#FACC15", logoUrl: null, venue: "Shougang Arena", wins: 52, losses: 5, ties: 0, points: 7825, pct: 0.912, homeRecord: "27-2", awayRecord: "25-3", last10: "9-1", streak: "W7", goalDiff: 92, rank: 1, playoffNote: "#1 Seed" },
  { id: "wtt-leb", leagueId: "wtt", externalId: null, name: "Felix Lebrun", city: "France", abbreviation: "LEB", conference: "WTT Rankings", division: "Singles", primaryColor: "#2563EB", secondaryColor: "#FFFFFF", logoUrl: null, venue: "Sud de France", wins: 45, losses: 10, ties: 0, points: 6140, pct: 0.818, homeRecord: "24-4", awayRecord: "21-6", last10: "8-2", streak: "W4", goalDiff: 68, rank: 2, playoffNote: "#2 Seed" },
  { id: "wtt-har", leagueId: "wtt", externalId: null, name: "Tomokazu Harimoto", city: "Japan", abbreviation: "HAR", conference: "WTT Rankings", division: "Singles", primaryColor: "#E11D48", secondaryColor: "#FFFFFF", logoUrl: null, venue: "Fukuoka Center", wins: 41, losses: 12, ties: 0, points: 5420, pct: 0.774, homeRecord: "22-5", awayRecord: "19-7", last10: "7-3", streak: "W2", goalDiff: 51, rank: 3, playoffNote: "#3 Seed" },
  { id: "wtt-cal", leagueId: "wtt", externalId: null, name: "Hugo Calderano", city: "Brazil", abbreviation: "CAL", conference: "WTT Rankings", division: "Singles", primaryColor: "#15803D", secondaryColor: "#FACC15", logoUrl: null, venue: "Rio Arena", wins: 38, losses: 14, ties: 0, points: 4890, pct: 0.731, homeRecord: "20-6", awayRecord: "18-8", last10: "7-3", streak: "W1", goalDiff: 42, rank: 4, playoffNote: "#4 Seed" },

  // Rugby (4 teams)
  { id: "rug-rsa", leagueId: "rugby", externalId: null, name: "Springboks", city: "South Africa", abbreviation: "RSA", conference: "World Rankings", division: "Test", primaryColor: "#15803D", secondaryColor: "#FACC15", logoUrl: null, venue: "Ellis Park", wins: 11, losses: 2, ties: 0, points: 48, pct: 0.846, homeRecord: "6-0", awayRecord: "5-2", last10: "9-1", streak: "W5", goalDiff: 142, rank: 1, playoffNote: "#1 World" },
  { id: "rug-nzl", leagueId: "rugby", externalId: null, name: "All Blacks", city: "New Zealand", abbreviation: "NZL", conference: "World Rankings", division: "Test", primaryColor: "#18181B", secondaryColor: "#FFFFFF", logoUrl: null, venue: "Eden Park", wins: 10, losses: 3, ties: 0, points: 44, pct: 0.769, homeRecord: "6-0", awayRecord: "4-3", last10: "8-2", streak: "W3", goalDiff: 118, rank: 2, playoffNote: "#2 World" },
  { id: "rug-ire", leagueId: "rugby", externalId: null, name: "Ireland", city: "Dublin", abbreviation: "IRE", conference: "World Rankings", division: "Test", primaryColor: "#16A34A", secondaryColor: "#FFFFFF", logoUrl: null, venue: "Aviva Stadium", wins: 9, losses: 3, ties: 0, points: 41, pct: 0.75, homeRecord: "5-1", awayRecord: "4-2", last10: "7-3", streak: "W2", goalDiff: 96, rank: 3, playoffNote: "Top 4" },
  { id: "rug-fra", leagueId: "rugby", externalId: null, name: "France", city: "Paris", abbreviation: "FRA", conference: "World Rankings", division: "Test", primaryColor: "#1D4ED8", secondaryColor: "#EF4444", logoUrl: null, venue: "Stade de France", wins: 8, losses: 4, ties: 0, points: 36, pct: 0.667, homeRecord: "5-1", awayRecord: "3-3", last10: "6-4", streak: "W1", goalDiff: 64, rank: 4, playoffNote: "Top 4" },

  // Field Hockey — FIH Pro League (4 teams)
  { id: "fih-ind", leagueId: "fih", externalId: null, name: "India", city: "New Delhi", abbreviation: "IND", conference: "FIH Pro League", division: "Men's", primaryColor: "#0EA5E9", secondaryColor: "#F97316", logoUrl: null, venue: "Kalinga Stadium", wins: 10, losses: 3, ties: 2, points: 32, pct: 0.733, homeRecord: "6-1-1", awayRecord: "4-2-1", last10: "7-2-1", streak: "W3", goalDiff: 19, rank: 1, playoffNote: "Leader" },
  { id: "fih-ned", leagueId: "fih", externalId: null, name: "Netherlands", city: "Amsterdam", abbreviation: "NED", conference: "FIH Pro League", division: "Men's", primaryColor: "#F97316", secondaryColor: "#FFFFFF", logoUrl: null, venue: "Wagener Stadium", wins: 9, losses: 3, ties: 3, points: 30, pct: 0.7, homeRecord: "5-1-2", awayRecord: "4-2-1", last10: "7-1-2", streak: "W2", goalDiff: 22, rank: 2, playoffNote: "Top 3" },
  { id: "fih-aus", leagueId: "fih", externalId: null, name: "Australia", city: "Perth", abbreviation: "AUS", conference: "FIH Pro League", division: "Men's", primaryColor: "#EAB308", secondaryColor: "#15803D", logoUrl: null, venue: "Perth Hockey Stadium", wins: 8, losses: 4, ties: 2, points: 26, pct: 0.643, homeRecord: "5-1-1", awayRecord: "3-3-1", last10: "6-3-1", streak: "W1", goalDiff: 11, rank: 3, playoffNote: "Top 3" },
  { id: "fih-bel", leagueId: "fih", externalId: null, name: "Belgium", city: "Brussels", abbreviation: "BEL", conference: "FIH Pro League", division: "Men's", primaryColor: "#DC2626", secondaryColor: "#FACC15", logoUrl: null, venue: "Wilrijkse Plein", wins: 7, losses: 5, ties: 2, points: 23, pct: 0.571, homeRecord: "4-2-1", awayRecord: "3-3-1", last10: "5-4-1", streak: "L1", goalDiff: 6, rank: 4, playoffNote: null },
];

export const MORE_PLAYERS = [
  // Kabaddi
  { id: "p-pkl-aslam", teamId: "pkl-pun", leagueId: "pkl", name: "Aslam Inamdar", number: "7", position: "RAID", height: "5'11\"", weight: "172 lbs", age: 26, nationality: "India", avatarColor: "#F97316", isLeader: true, stats: { raidPts: 168, tacklePts: 22, super10: 8, avgPts: "9.4" }, gameLog: makeLog(["vs PAT", "@ JAI", "vs MUM", "@ BLR", "vs TEL", "vs HAR", "@ UP", "vs DEL"], [12, 9, 14, 11, 8, 13, 10, 12], [2, 1, 2, 1, 0, 2, 1, 1], "PTS") },
  { id: "p-pkl-arjun", teamId: "pkl-jai", leagueId: "pkl", name: "Arjun Deshwal", number: "9", position: "RAID", height: "6'0\"", weight: "176 lbs", age: 27, nationality: "India", avatarColor: "#EC4899", isLeader: true, stats: { raidPts: 194, tacklePts: 6, super10: 11, avgPts: "10.8" }, gameLog: makeLog(["@ PUN", "vs PAT", "vs MUM", "@ BLR", "vs TEL", "vs BEN", "@ DEL", "vs GUJ"], [14, 11, 9, 15, 12, 10, 13, 11], [0, 1, 0, 1, 0, 0, 1, 0], "PTS") },
  { id: "p-pkl-pawan", teamId: "pkl-tel", leagueId: "pkl", name: "Pawan Sehrawat", number: "17", position: "RAID", height: "6'1\"", weight: "180 lbs", age: 30, nationality: "India", avatarColor: "#EAB308", isLeader: false, stats: { raidPts: 182, tacklePts: 14, super10: 9, avgPts: "10.2" }, gameLog: makeLog(["@ PUN", "@ PAT", "@ JAI", "vs MUM", "vs BLR", "vs TAM", "vs UP", "@ BEN"], [10, 13, 9, 11, 16, 12, 8, 14], [1, 1, 0, 2, 1, 1, 0, 1], "PTS") },
  // Volleyball
  { id: "p-vnl-ishikawa", teamId: "vnl-jpn", leagueId: "vnl", name: "Yuki Ishikawa", number: "14", position: "OH", height: "6'4\"", weight: "185 lbs", age: 31, nationality: "Japan", avatarColor: "#E11D48", isLeader: true, stats: { pts: 214, spikes: 178, blocks: 19, aces: 17 }, gameLog: makeLog(["vs POL", "@ ITA", "vs BRA", "@ USA", "vs FRA", "vs SLO", "vs CAN", "vs ARG"], [24, 19, 22, 18, 25, 17, 21, 20], [2, 3, 1, 2, 3, 2, 1, 2], "PTS") },
  { id: "p-vnl-leon", teamId: "vnl-pol", leagueId: "vnl", name: "Wilfredo Leon", number: "9", position: "OH", height: "6'7\"", weight: "212 lbs", age: 33, nationality: "Poland", avatarColor: "#DC2626", isLeader: true, stats: { pts: 229, spikes: 184, blocks: 16, aces: 29 }, gameLog: makeLog(["@ JPN", "vs ITA", "@ BRA", "vs USA", "vs FRA", "vs SRB", "vs GER", "vs CUB"], [26, 21, 19, 24, 22, 18, 25, 20], [4, 3, 2, 4, 3, 2, 5, 3], "PTS") },
  // Badminton
  { id: "p-bwf-axelsen", teamId: "bwf-axe", leagueId: "bwf", name: "Viktor Axelsen", number: "1", position: "MS", height: "6'4\"", weight: "194 lbs", age: 32, nationality: "Denmark", avatarColor: "#DC2626", isLeader: true, stats: { record: "48-6", titles: 6, smash: "312 km/h", winPct: "88.9%" }, gameLog: makeLog(["AE", "IND", "MAS", "SGP", "INA", "JPN", "DEN", "WTF"], [21, 21, 19, 21, 21, 21, 18, 21], [2, 2, 1, 2, 2, 2, 1, 2], "PTS") },
  { id: "p-bwf-lakshya", teamId: "bwf-sen", leagueId: "bwf", name: "Lakshya Sen", number: "3", position: "MS", height: "5'11\"", weight: "152 lbs", age: 25, nationality: "India", avatarColor: "#0EA5E9", isLeader: false, stats: { record: "39-12", titles: 3, smash: "301 km/h", winPct: "76.5%" }, gameLog: makeLog(["AE", "IND", "MAS", "SGP", "INA", "JPN", "DEN", "WTF"], [21, 18, 21, 19, 21, 16, 21, 21], [2, 1, 2, 1, 2, 1, 2, 2], "PTS") },
  // Table Tennis
  { id: "p-wtt-wcq", teamId: "wtt-wcq", leagueId: "wtt", name: "Wang Chuqin", number: "1", position: "MS", height: "6'0\"", weight: "160 lbs", age: 26, nationality: "China", avatarColor: "#DC2626", isLeader: true, stats: { record: "52-5", titles: 7, rankPts: 7825, winPct: "91.2%" }, gameLog: makeLog(["SGP", "KOR", "MAC", "FRA", "GER", "JPN", "USA", "FIN"], [4, 4, 4, 3, 4, 4, 4, 4], [0, 1, 0, 2, 1, 0, 1, 1], "GMS") },
  // Rugby
  { id: "p-rug-kolisi", teamId: "rug-rsa", leagueId: "rugby", name: "Siya Kolisi", number: "6", position: "FLK", height: "6'2\"", weight: "231 lbs", age: 35, nationality: "South Africa", avatarColor: "#15803D", isLeader: true, stats: { tries: 4, tackles: 118, carries: 86, wins: 11 }, gameLog: makeLog(["vs NZL", "@ IRE", "vs FRA", "vs ENG", "@ AUS", "vs ARG", "@ WAL", "vs SCO"], [14, 16, 12, 15, 13, 18, 11, 14], [1, 0, 1, 0, 0, 1, 0, 1], "TCK") },
  // Field Hockey
  { id: "p-fih-harmanpreet", teamId: "fih-ind", leagueId: "fih", name: "Harmanpreet Singh", number: "13", position: "DF", height: "5'11\"", weight: "174 lbs", age: 30, nationality: "India", avatarColor: "#0EA5E9", isLeader: true, stats: { goals: 19, pcGoals: 14, assists: 5, caps: 238 }, gameLog: makeLog(["vs NED", "@ AUS", "vs BEL", "@ GER", "vs ARG", "vs GBR", "@ ESP", "vs IRL"], [2, 1, 2, 0, 3, 1, 2, 1], [1, 0, 1, 0, 2, 1, 1, 0], "G") },
];

export const MORE_GAMES = [
  // Kabaddi LIVE
  {
    id: "g-pkl-pun-jai",
    leagueId: "pkl",
    externalId: null,
    homeTeamId: "pkl-pun",
    awayTeamId: "pkl-jai",
    status: "live",
    homeScore: 28,
    awayScore: 26,
    period: 2,
    clock: "6:14",
    startTime: hoursFromNow(-0.7),
    venue: "Shree Shiv Chhatrapati",
    broadcast: "Star Sports / Hotstar",
    homeWinProb: 58,
    lineScores: { home: [16, 12], away: [14, 12] },
    teamStats: simpleStats([["Raid Points", 17, 15], ["Tackle Points", 8, 9], ["All-Outs", 1, 1], ["Super Raids", 2, 1]]),
    playerStats: {
      home: [box("p-pkl-aslam", "Aslam Inamdar", "7", "RAID", "2H", "11", "2", "1", "1", "RPT", "TPT", "SR", "S10")],
      away: [box("p-pkl-arjun", "Arjun Deshwal", "9", "RAID", "2H", "12", "0", "1", "1", "RPT", "TPT", "SR", "S10")],
    },
    source: "sim",
  },
  // Volleyball LIVE
  {
    id: "g-vnl-pol-jpn",
    leagueId: "vnl",
    externalId: null,
    homeTeamId: "vnl-pol",
    awayTeamId: "vnl-jpn",
    status: "live",
    homeScore: 2,
    awayScore: 1,
    period: 4,
    clock: "SET 4 · 19-17",
    startTime: hoursFromNow(-1.4),
    venue: "Ergo Arena",
    broadcast: "VBTV / ESPN+",
    homeWinProb: 66,
    lineScores: { home: [25, 22, 25, 19], away: [21, 25, 20, 17] },
    teamStats: simpleStats([["Attack Points", 52, 48], ["Block Points", 11, 8], ["Service Aces", 7, 5], ["Digs", 38, 44]]),
    playerStats: {
      home: [box("p-vnl-leon", "Wilfredo Leon", "9", "OH", "S4", "22", "17", "2", "3", "PTS", "SPK", "BLK", "ACE")],
      away: [box("p-vnl-ishikawa", "Yuki Ishikawa", "14", "OH", "S4", "20", "16", "2", "2", "PTS", "SPK", "BLK", "ACE")],
    },
    source: "sim",
  },
  // Badminton LIVE
  {
    id: "g-bwf-axe-sen",
    leagueId: "bwf",
    externalId: null,
    homeTeamId: "bwf-axe",
    awayTeamId: "bwf-sen",
    status: "live",
    homeScore: 1,
    awayScore: 1,
    period: 3,
    clock: "G3 · 16-14",
    startTime: hoursFromNow(-0.9),
    venue: "Royal Arena",
    broadcast: "BWF TV / JioCinema",
    homeWinProb: 56,
    lineScores: { home: [21, 18, 16], away: [17, 21, 14] },
    teamStats: simpleStats([["Smash Winners", 19, 16], ["Net Winners", 12, 14], ["Longest Rally", 44, 44], ["Unforced Err", 9, 11]]),
    playerStats: {
      home: [box("p-bwf-axelsen", "Viktor Axelsen", "1", "MS", "G3", "19", "12", "55", "308", "SMH", "NET", "PTS", "KMH")],
      away: [box("p-bwf-lakshya", "Lakshya Sen", "3", "MS", "G3", "16", "14", "52", "299", "SMH", "NET", "PTS", "KMH")],
    },
    source: "sim",
  },
  // Table Tennis LIVE
  {
    id: "g-wtt-wcq-leb",
    leagueId: "wtt",
    externalId: null,
    homeTeamId: "wtt-wcq",
    awayTeamId: "wtt-leb",
    status: "live",
    homeScore: 2,
    awayScore: 1,
    period: 4,
    clock: "G4 · 8-6",
    startTime: hoursFromNow(-0.4),
    venue: "Shougang Arena",
    broadcast: "WTT YouTube",
    homeWinProb: 67,
    lineScores: { home: [11, 9, 11, 8], away: [8, 11, 7, 6] },
    teamStats: simpleStats([["Serve Pts Won %", 64, 57, "%"], ["FH Winners", 18, 14], ["BH Winners", 12, 15], ["Total Points", 39, 32]]),
    playerStats: {
      home: [box("p-wtt-wcq", "Wang Chuqin", "1", "MS", "G4", "39", "18", "12", "64%", "PTS", "FH", "BH", "SRV")],
      away: [box("wtt-leb-p", "Felix Lebrun", "2", "MS", "G4", "32", "14", "15", "57%", "PTS", "FH", "BH", "SRV")],
    },
    source: "sim",
  },
  // Rugby LIVE
  {
    id: "g-rug-rsa-nzl",
    leagueId: "rugby",
    externalId: null,
    homeTeamId: "rug-rsa",
    awayTeamId: "rug-nzl",
    status: "live",
    homeScore: 24,
    awayScore: 20,
    period: 2,
    clock: "64'",
    startTime: hoursFromNow(-1.1),
    venue: "Ellis Park",
    broadcast: "SuperSport / Peacock",
    homeWinProb: 62,
    lineScores: { home: [14, 10], away: [10, 10] },
    teamStats: simpleStats([["Tries", 3, 2], ["Possession", 53, 47, "%"], ["Meters Carried", 412, 386], ["Tackles Made", 118, 129]]),
    playerStats: {
      home: [box("p-rug-kolisi", "Siya Kolisi", "6", "FLK", "64'", "1", "14", "9", "62", "TRY", "TCK", "CAR", "MTR")],
      away: [box("rug-barrett", "Beauden Barrett", "10", "FH", "64'", "1", "10", "8", "78", "TRY", "PTS", "CAR", "MTR")],
    },
    source: "sim",
  },
  // Field Hockey LIVE
  {
    id: "g-fih-ind-ned",
    leagueId: "fih",
    externalId: null,
    homeTeamId: "fih-ind",
    awayTeamId: "fih-ned",
    status: "live",
    homeScore: 3,
    awayScore: 2,
    period: 4,
    clock: "5:20",
    startTime: hoursFromNow(-1.0),
    venue: "Kalinga Stadium",
    broadcast: "Watch.Hockey / Sports18",
    homeWinProb: 64,
    lineScores: { home: [1, 1, 0, 1], away: [0, 1, 1, 0] },
    teamStats: simpleStats([["Circle Entries", 18, 15], ["Penalty Corners", 6, 5], ["Shots on Goal", 11, 9], ["Possession", 52, 48, "%"]]),
    playerStats: {
      home: [box("p-fih-harmanpreet", "Harmanpreet Singh", "13", "DF", "Q4", "2", "0", "4", "8.6", "G", "A", "PC", "RTG")],
      away: [box("fih-janssen", "Jip Janssen", "8", "DF", "Q4", "1", "0", "3", "7.9", "G", "A", "PC", "RTG")],
    },
    source: "sim",
  },

  // Scheduled extra matches
  { id: "g-pkl-pat-mum", leagueId: "pkl", externalId: null, homeTeamId: "pkl-pat", awayTeamId: "pkl-mum", status: "scheduled", homeScore: 0, awayScore: 0, period: 0, clock: "PRE", startTime: hoursFromNow(4), venue: "Patliputra Sports", broadcast: "Star Sports", homeWinProb: 56, lineScores: { home: [], away: [] }, teamStats: [], playerStats: { home: [], away: [] }, source: "sim" },
  { id: "g-vnl-ita-bra", leagueId: "vnl", externalId: null, homeTeamId: "vnl-ita", awayTeamId: "vnl-bra", status: "scheduled", homeScore: 0, awayScore: 0, period: 0, clock: "PRE", startTime: hoursFromNow(9), venue: "PalaLottomatica", broadcast: "VBTV", homeWinProb: 55, lineScores: { home: [], away: [] }, teamStats: [], playerStats: { home: [], away: [] }, source: "sim" },
  { id: "g-fih-aus-bel", leagueId: "fih", externalId: null, homeTeamId: "fih-aus", awayTeamId: "fih-bel", status: "scheduled", homeScore: 0, awayScore: 0, period: 0, clock: "PRE", startTime: hoursFromNow(24), venue: "Perth Hockey Stadium", broadcast: "Watch.Hockey", homeWinProb: 54, lineScores: { home: [], away: [] }, teamStats: [], playerStats: { home: [], away: [] }, source: "sim" },
];

export const MORE_PLAY_BY_PLAY = [
  { gameId: "g-pkl-pun-jai", sequence: 1, period: 2, clock: "6:14", teamId: "pkl-pun", eventType: "score", headline: "SUPER RAID — 3 Points!", description: "Aslam Inamdar escapes an ankle hold and crosses the midline with three defenders tagged!", homeScore: 28, awayScore: 26, isScoring: true },
  { gameId: "g-vnl-pol-jpn", sequence: 1, period: 4, clock: "SET 4", teamId: "vnl-pol", eventType: "score", headline: "Monster Block at the Net!", description: "Poland closes the seam on the outside attack to move ahead 19-17 in Set 4.", homeScore: 2, awayScore: 1, isScoring: true },
  { gameId: "g-bwf-axe-sen", sequence: 1, period: 3, clock: "G3", teamId: "bwf-axe", eventType: "score", headline: "Jump Smash Winner!", description: "Viktor Axelsen finishes a 36-shot rally with a steep crosscourt smash at 308 km/h.", homeScore: 1, awayScore: 1, isScoring: true },
  { gameId: "g-wtt-wcq-leb", sequence: 1, period: 4, clock: "G4", teamId: "wtt-wcq", eventType: "score", headline: "Forehand Counter-Loop!", description: "Wang Chuqin redirects wide off the table to take an 8-6 lead in Game 4.", homeScore: 2, awayScore: 1, isScoring: true },
  { gameId: "g-rug-rsa-nzl", sequence: 1, period: 2, clock: "64'", teamId: "rug-rsa", eventType: "score", headline: "TRY — Driving Maul!", description: "Springboks rumble over from the 5m lineout and nail the conversion.", homeScore: 24, awayScore: 20, isScoring: true },
  { gameId: "g-fih-ind-ned", sequence: 1, period: 4, clock: "5:20", teamId: "fih-ind", eventType: "goal", headline: "DRAG-FLICK GOAL!", description: "Harmanpreet Singh blasts a penalty corner drag-flick into the top-left corner!", homeScore: 3, awayScore: 2, isScoring: true },
];
