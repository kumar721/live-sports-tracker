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

export const EXTRA_LEAGUES = [
  {
    id: "ucl",
    name: "UEFA Champions League",
    shortName: "UCL",
    sport: "soccer",
    season: "2026-27",
    logoColor: "#3B82F6",
    standingsUnit: "pts",
    periodLabel: "Half",
    totalPeriods: 2,
  },
  {
    id: "nhl",
    name: "National Hockey League",
    shortName: "NHL",
    sport: "hockey",
    season: "2026-27",
    logoColor: "#06B6D4",
    standingsUnit: "pts",
    periodLabel: "P",
    totalPeriods: 3,
  },
  {
    id: "ipl",
    name: "Indian Premier League (Cricket)",
    shortName: "Cricket",
    sport: "cricket",
    season: "2026",
    logoColor: "#F59E0B",
    standingsUnit: "pts",
    periodLabel: "Inn",
    totalPeriods: 2,
  },
  {
    id: "f1",
    name: "Formula 1 World Championship",
    shortName: "F1",
    sport: "motorsport",
    season: "2026",
    logoColor: "#EF4444",
    standingsUnit: "pts",
    periodLabel: "Lap",
    totalPeriods: 58,
  },
  {
    id: "ufc",
    name: "Ultimate Fighting Championship",
    shortName: "UFC",
    sport: "mma",
    season: "2026",
    logoColor: "#DC2626",
    standingsUnit: "pct",
    periodLabel: "Rd",
    totalPeriods: 5,
  },
  {
    id: "atp",
    name: "ATP Tennis Tour",
    shortName: "Tennis",
    sport: "tennis",
    season: "2026",
    logoColor: "#84CC16",
    standingsUnit: "pts",
    periodLabel: "Set",
    totalPeriods: 5,
  },
  {
    id: "pga",
    name: "PGA Tour Golf",
    shortName: "Golf",
    sport: "golf",
    season: "2026",
    logoColor: "#22C55E",
    standingsUnit: "pts",
    periodLabel: "Rd",
    totalPeriods: 4,
  },
  {
    id: "wnba",
    name: "Women's National Basketball Association",
    shortName: "WNBA",
    sport: "basketball",
    season: "2026",
    logoColor: "#FB923C",
    standingsUnit: "pct",
    periodLabel: "Q",
    totalPeriods: 4,
  },
];

export const EXTRA_TEAMS = [
  // UCL (6 teams)
  { id: "ucl-rma", leagueId: "ucl", externalId: "86", name: "Real Madrid", city: "Madrid", abbreviation: "RMA", conference: "League Phase", division: "Europe", primaryColor: "#FEBE10", secondaryColor: "#00529F", logoUrl: null, venue: "Santiago Bernabeu", wins: 5, losses: 1, ties: 0, points: 15, pct: 0.833, homeRecord: "3-0-0", awayRecord: "2-0-1", last10: "5-1", streak: "W4", goalDiff: 11, rank: 1, playoffNote: "R16" },
  { id: "ucl-fcb", leagueId: "ucl", externalId: "83", name: "Barcelona", city: "Barcelona", abbreviation: "FCB", conference: "League Phase", division: "Europe", primaryColor: "#A50044", secondaryColor: "#004D98", logoUrl: null, venue: "Spotify Camp Nou", wins: 4, losses: 1, ties: 1, points: 13, pct: 0.722, homeRecord: "3-0-0", awayRecord: "1-1-1", last10: "4-1-1", streak: "W2", goalDiff: 9, rank: 2, playoffNote: "R16" },
  { id: "ucl-bay", leagueId: "ucl", externalId: "132", name: "Bayern Munich", city: "Munich", abbreviation: "BAY", conference: "League Phase", division: "Europe", primaryColor: "#DC052D", secondaryColor: "#0066B2", logoUrl: null, venue: "Allianz Arena", wins: 4, losses: 2, ties: 0, points: 12, pct: 0.667, homeRecord: "3-0-0", awayRecord: "1-0-2", last10: "4-2", streak: "W3", goalDiff: 8, rank: 3, playoffNote: "R16" },
  { id: "ucl-int", leagueId: "ucl", externalId: "110", name: "Inter Milan", city: "Milan", abbreviation: "INT", conference: "League Phase", division: "Europe", primaryColor: "#010E80", secondaryColor: "#000000", logoUrl: null, venue: "San Siro", wins: 3, losses: 1, ties: 2, points: 11, pct: 0.611, homeRecord: "2-1-0", awayRecord: "1-1-1", last10: "3-2-1", streak: "D1", goalDiff: 5, rank: 4, playoffNote: "R16" },
  { id: "ucl-psg", leagueId: "ucl", externalId: "160", name: "Paris SG", city: "Paris", abbreviation: "PSG", conference: "League Phase", division: "Europe", primaryColor: "#004170", secondaryColor: "#DA291C", logoUrl: null, venue: "Parc des Princes", wins: 3, losses: 2, ties: 1, points: 10, pct: 0.556, homeRecord: "2-1-0", awayRecord: "1-0-2", last10: "3-1-2", streak: "W1", goalDiff: 4, rank: 5, playoffNote: "Playoff" },
  { id: "ucl-bvb", leagueId: "ucl", externalId: "124", name: "Dortmund", city: "Dortmund", abbreviation: "BVB", conference: "League Phase", division: "Europe", primaryColor: "#FDE100", secondaryColor: "#000000", logoUrl: null, venue: "Signal Iduna Park", wins: 3, losses: 3, ties: 0, points: 9, pct: 0.5, homeRecord: "2-0-1", awayRecord: "1-0-2", last10: "3-3", streak: "L1", goalDiff: 2, rank: 6, playoffNote: "Playoff" },

  // NHL (6 teams)
  { id: "nhl-edm", leagueId: "nhl", externalId: "6", name: "Oilers", city: "Edmonton", abbreviation: "EDM", conference: "Western", division: "Pacific", primaryColor: "#041E42", secondaryColor: "#FF4C00", logoUrl: null, venue: "Rogers Place", wins: 22, losses: 10, ties: 3, points: 47, pct: 0.671, homeRecord: "12-4-1", awayRecord: "10-6-2", last10: "7-2-1", streak: "W3", goalDiff: 24, rank: 1, playoffNote: "Playoffs" },
  { id: "nhl-col", leagueId: "nhl", externalId: "17", name: "Avalanche", city: "Colorado", abbreviation: "COL", conference: "Western", division: "Central", primaryColor: "#6F263D", secondaryColor: "#236192", logoUrl: null, venue: "Ball Arena", wins: 21, losses: 11, ties: 2, points: 44, pct: 0.647, homeRecord: "12-5-1", awayRecord: "9-6-1", last10: "6-3-1", streak: "W2", goalDiff: 18, rank: 2, playoffNote: "Playoffs" },
  { id: "nhl-vgk", leagueId: "nhl", externalId: "37", name: "Golden Knights", city: "Vegas", abbreviation: "VGK", conference: "Western", division: "Pacific", primaryColor: "#B4975A", secondaryColor: "#333F42", logoUrl: null, venue: "T-Mobile Arena", wins: 20, losses: 11, ties: 3, points: 43, pct: 0.632, homeRecord: "11-5-2", awayRecord: "9-6-1", last10: "6-4-0", streak: "W1", goalDiff: 15, rank: 3, playoffNote: "Playoffs" },
  { id: "nhl-fla", leagueId: "nhl", externalId: "26", name: "Panthers", city: "Florida", abbreviation: "FLA", conference: "Eastern", division: "Atlantic", primaryColor: "#C8102E", secondaryColor: "#041E42", logoUrl: null, venue: "Amerant Bank Arena", wins: 23, losses: 9, ties: 2, points: 48, pct: 0.706, homeRecord: "13-4-0", awayRecord: "10-5-2", last10: "8-2-0", streak: "W4", goalDiff: 29, rank: 1, playoffNote: "Playoffs" },
  { id: "nhl-nyr", leagueId: "nhl", externalId: "13", name: "Rangers", city: "New York", abbreviation: "NYR", conference: "Eastern", division: "Metropolitan", primaryColor: "#0038A8", secondaryColor: "#CE1126", logoUrl: null, venue: "Madison Square Garden", wins: 20, losses: 12, ties: 2, points: 42, pct: 0.618, homeRecord: "11-5-1", awayRecord: "9-7-1", last10: "5-4-1", streak: "L1", goalDiff: 12, rank: 2, playoffNote: "Playoffs" },
  { id: "nhl-tor", leagueId: "nhl", externalId: "21", name: "Maple Leafs", city: "Toronto", abbreviation: "TOR", conference: "Eastern", division: "Atlantic", primaryColor: "#00205B", secondaryColor: "#FFFFFF", logoUrl: null, venue: "Scotiabank Arena", wins: 19, losses: 12, ties: 3, points: 41, pct: 0.603, homeRecord: "11-6-1", awayRecord: "8-6-2", last10: "6-3-1", streak: "W2", goalDiff: 11, rank: 3, playoffNote: "Playoffs" },

  // Cricket — IPL (6 teams)
  { id: "ipl-mi", leagueId: "ipl", externalId: null, name: "Mumbai Indians", city: "Mumbai", abbreviation: "MI", conference: "IPL Table", division: "T20", primaryColor: "#004BA0", secondaryColor: "#D1AB3E", logoUrl: null, venue: "Wankhede Stadium", wins: 9, losses: 3, ties: 0, points: 18, pct: 0.75, homeRecord: "5-1", awayRecord: "4-2", last10: "8-2", streak: "W4", goalDiff: 1.42, rank: 1, playoffNote: "Qualify" },
  { id: "ipl-csk", leagueId: "ipl", externalId: null, name: "Super Kings", city: "Chennai", abbreviation: "CSK", conference: "IPL Table", division: "T20", primaryColor: "#F9CD05", secondaryColor: "#0081E9", logoUrl: null, venue: "M. A. Chidambaram", wins: 8, losses: 4, ties: 0, points: 16, pct: 0.667, homeRecord: "5-1", awayRecord: "3-3", last10: "7-3", streak: "W2", goalDiff: 0.98, rank: 2, playoffNote: "Qualify" },
  { id: "ipl-rcb", leagueId: "ipl", externalId: null, name: "Royal Challengers", city: "Bengaluru", abbreviation: "RCB", conference: "IPL Table", division: "T20", primaryColor: "#EC1C24", secondaryColor: "#000000", logoUrl: null, venue: "M. Chinnaswamy", wins: 7, losses: 5, ties: 0, points: 14, pct: 0.583, homeRecord: "4-2", awayRecord: "3-3", last10: "6-4", streak: "W3", goalDiff: 0.61, rank: 3, playoffNote: "Qualify" },
  { id: "ipl-kkr", leagueId: "ipl", externalId: null, name: "Knight Riders", city: "Kolkata", abbreviation: "KKR", conference: "IPL Table", division: "T20", primaryColor: "#3A225D", secondaryColor: "#B3A123", logoUrl: null, venue: "Eden Gardens", wins: 7, losses: 5, ties: 0, points: 14, pct: 0.583, homeRecord: "4-2", awayRecord: "3-3", last10: "5-5", streak: "L1", goalDiff: 0.44, rank: 4, playoffNote: "Qualify" },
  { id: "ipl-srh", leagueId: "ipl", externalId: null, name: "Sunrisers", city: "Hyderabad", abbreviation: "SRH", conference: "IPL Table", division: "T20", primaryColor: "#FF822A", secondaryColor: "#000000", logoUrl: null, venue: "Rajiv Gandhi Intl", wins: 6, losses: 6, ties: 0, points: 12, pct: 0.5, homeRecord: "4-2", awayRecord: "2-4", last10: "5-5", streak: "W1", goalDiff: 0.12, rank: 5, playoffNote: null },
  { id: "ipl-rr", leagueId: "ipl", externalId: null, name: "Royals", city: "Rajasthan", abbreviation: "RR", conference: "IPL Table", division: "T20", primaryColor: "#EA1A85", secondaryColor: "#254AA5", logoUrl: null, venue: "Sawai Mansingh", wins: 5, losses: 7, ties: 0, points: 10, pct: 0.417, homeRecord: "3-3", awayRecord: "2-4", last10: "4-6", streak: "L2", goalDiff: -0.35, rank: 6, playoffNote: null },

  // Formula 1 Constructors (6 teams)
  { id: "f1-mcl", leagueId: "f1", externalId: null, name: "McLaren F1", city: "Woking", abbreviation: "MCL", conference: "Constructors", division: "F1", primaryColor: "#FF8000", secondaryColor: "#47C7FC", logoUrl: null, venue: "Silverstone Circuit", wins: 6, losses: 0, ties: 0, points: 392, pct: 0.88, homeRecord: "3-0", awayRecord: "3-0", last10: "6-0", streak: "W2", goalDiff: 48, rank: 1, playoffNote: "Leader" },
  { id: "f1-fer", leagueId: "f1", externalId: null, name: "Scuderia Ferrari", city: "Maranello", abbreviation: "FER", conference: "Constructors", division: "F1", primaryColor: "#E8002D", secondaryColor: "#FFF200", logoUrl: null, venue: "Autodromo Monza", wins: 5, losses: 0, ties: 0, points: 344, pct: 0.81, homeRecord: "2-0", awayRecord: "3-0", last10: "5-0", streak: "W1", goalDiff: 21, rank: 2, playoffNote: "Podium" },
  { id: "f1-rbr", leagueId: "f1", externalId: null, name: "Red Bull Racing", city: "Milton Keynes", abbreviation: "RBR", conference: "Constructors", division: "F1", primaryColor: "#3671C6", secondaryColor: "#FF1E00", logoUrl: null, venue: "Red Bull Ring", wins: 7, losses: 0, ties: 0, points: 330, pct: 0.78, homeRecord: "4-0", awayRecord: "3-0", last10: "4-0", streak: "W1", goalDiff: 18, rank: 3, playoffNote: "Podium" },
  { id: "f1-mer", leagueId: "f1", externalId: null, name: "Mercedes-AMG", city: "Brackley", abbreviation: "MER", conference: "Constructors", division: "F1", primaryColor: "#27F4D2", secondaryColor: "#000000", logoUrl: null, venue: "Circuit de Monaco", wins: 2, losses: 0, ties: 0, points: 248, pct: 0.65, homeRecord: "1-0", awayRecord: "1-0", last10: "2-0", streak: "L1", goalDiff: -12, rank: 4, playoffNote: null },
  { id: "f1-amr", leagueId: "f1", externalId: null, name: "Aston Martin", city: "Silverstone", abbreviation: "AMR", conference: "Constructors", division: "F1", primaryColor: "#229971", secondaryColor: "#CEDC00", logoUrl: null, venue: "Suzuka Circuit", wins: 0, losses: 0, ties: 0, points: 98, pct: 0.42, homeRecord: "0-0", awayRecord: "0-0", last10: "0-0", streak: "L2", goalDiff: -45, rank: 5, playoffNote: null },
  { id: "f1-wil", leagueId: "f1", externalId: null, name: "Williams Racing", city: "Grove", abbreviation: "WIL", conference: "Constructors", division: "F1", primaryColor: "#64C4FF", secondaryColor: "#041E42", logoUrl: null, venue: "Spa-Francorchamps", wins: 0, losses: 0, ties: 0, points: 42, pct: 0.25, homeRecord: "0-0", awayRecord: "0-0", last10: "0-0", streak: "L3", goalDiff: -72, rank: 6, playoffNote: null },

  // UFC Camps / Top Contenders (4)
  { id: "ufc-aka", leagueId: "ufc", externalId: null, name: "American Kickboxing", city: "San Jose", abbreviation: "AKA", conference: "Pound-for-Pound", division: "Lightweight", primaryColor: "#DC2626", secondaryColor: "#FACC15", logoUrl: null, venue: "T-Mobile Arena", wins: 26, losses: 1, ties: 0, points: 0, pct: 0.963, homeRecord: "14-0", awayRecord: "12-1", last10: "10-0", streak: "W14", goalDiff: 19, rank: 1, playoffNote: "Champion" },
  { id: "ufc-ckb", leagueId: "ufc", externalId: null, name: "City Kickboxing", city: "Auckland", abbreviation: "CKB", conference: "Pound-for-Pound", division: "Middleweight", primaryColor: "#0F172A", secondaryColor: "#38BDF8", logoUrl: null, venue: "Qudos Bank Arena", wins: 24, losses: 3, ties: 0, points: 0, pct: 0.889, homeRecord: "13-1", awayRecord: "11-2", last10: "8-2", streak: "W2", goalDiff: 15, rank: 2, playoffNote: "#1 Cont." },
  { id: "ufc-att", leagueId: "ufc", externalId: null, name: "American Top Team", city: "Coconut Creek", abbreviation: "ATT", conference: "Pound-for-Pound", division: "Welterweight", primaryColor: "#B91C1C", secondaryColor: "#FFFFFF", logoUrl: null, venue: "Kaseya Center", wins: 21, losses: 4, ties: 0, points: 0, pct: 0.84, homeRecord: "12-2", awayRecord: "9-2", last10: "7-3", streak: "W3", goalDiff: 11, rank: 3, playoffNote: "Top 5" },
  { id: "ufc-chp", leagueId: "ufc", externalId: null, name: "Chute Boxe", city: "Sao Paulo", abbreviation: "CHB", conference: "Pound-for-Pound", division: "Light Heavy", primaryColor: "#16A34A", secondaryColor: "#FACC15", logoUrl: null, venue: "Farmasi Arena", wins: 19, losses: 4, ties: 0, points: 0, pct: 0.826, homeRecord: "11-1", awayRecord: "8-3", last10: "8-2", streak: "W4", goalDiff: 12, rank: 4, playoffNote: "Champion" },

  // ATP Tennis Stars (4 entries)
  { id: "atp-sin", leagueId: "atp", externalId: null, name: "Jannik Sinner", city: "Italy", abbreviation: "SIN", conference: "ATP Rankings", division: "Singles", primaryColor: "#EA580C", secondaryColor: "#FFFFFF", logoUrl: null, venue: "Rod Laver Arena", wins: 68, losses: 6, ties: 0, points: 11430, pct: 0.919, homeRecord: "35-2", awayRecord: "33-4", last10: "9-1", streak: "W8", goalDiff: 112, rank: 1, playoffNote: "#1 Seed" },
  { id: "atp-alc", leagueId: "atp", externalId: null, name: "Carlos Alcaraz", city: "Spain", abbreviation: "ALC", conference: "ATP Rankings", division: "Singles", primaryColor: "#EAB308", secondaryColor: "#DC2626", logoUrl: null, venue: "Court Philippe-Chatrier", wins: 59, losses: 11, ties: 0, points: 8910, pct: 0.843, homeRecord: "31-4", awayRecord: "28-7", last10: "8-2", streak: "W5", goalDiff: 94, rank: 2, playoffNote: "#2 Seed" },
  { id: "atp-zve", leagueId: "atp", externalId: null, name: "Alexander Zverev", city: "Germany", abbreviation: "ZVE", conference: "ATP Rankings", division: "Singles", primaryColor: "#2563EB", secondaryColor: "#FACC15", logoUrl: null, venue: "Centre Court", wins: 62, losses: 18, ties: 0, points: 7915, pct: 0.775, homeRecord: "33-7", awayRecord: "29-11", last10: "7-3", streak: "W2", goalDiff: 68, rank: 3, playoffNote: "#3 Seed" },
  { id: "atp-djo", leagueId: "atp", externalId: null, name: "Novak Djokovic", city: "Serbia", abbreviation: "DJO", conference: "ATP Rankings", division: "Singles", primaryColor: "#1D4ED8", secondaryColor: "#EF4444", logoUrl: null, venue: "Arthur Ashe Stadium", wins: 44, losses: 9, ties: 0, points: 6210, pct: 0.83, homeRecord: "24-4", awayRecord: "20-5", last10: "8-2", streak: "W3", goalDiff: 61, rank: 4, playoffNote: "#4 Seed" },

  // PGA Golf Leaders (4 entries)
  { id: "pga-sch", leagueId: "pga", externalId: null, name: "Scottie Scheffler", city: "USA", abbreviation: "SCH", conference: "FedExCup", division: "PGA Tour", primaryColor: "#15803D", secondaryColor: "#FACC15", logoUrl: null, venue: "Augusta National", wins: 7, losses: 0, ties: 0, points: 5412, pct: 0.94, homeRecord: "16 Top10", awayRecord: "68.2 AVG", last10: "9-1", streak: "W2", goalDiff: 18, rank: 1, playoffNote: "#1 OWGR" },
  { id: "pga-schau", leagueId: "pga", externalId: null, name: "Xander Schauffele", city: "USA", abbreviation: "XSC", conference: "FedExCup", division: "PGA Tour", primaryColor: "#0369A1", secondaryColor: "#FFFFFF", logoUrl: null, venue: "Royal Troon", wins: 3, losses: 0, ties: 0, points: 4280, pct: 0.86, homeRecord: "14 Top10", awayRecord: "68.9 AVG", last10: "8-2", streak: "W1", goalDiff: 14, rank: 2, playoffNote: "Major W" },
  { id: "pga-mci", leagueId: "pga", externalId: null, name: "Rory McIlroy", city: "N. Ireland", abbreviation: "RMC", conference: "FedExCup", division: "PGA Tour", primaryColor: "#047857", secondaryColor: "#10B981", logoUrl: null, venue: "TPC Sawgrass", wins: 2, losses: 0, ties: 0, points: 3695, pct: 0.81, homeRecord: "11 Top10", awayRecord: "69.4 AVG", last10: "7-3", streak: "W1", goalDiff: 11, rank: 3, playoffNote: "Tour" },
  { id: "pga-col", leagueId: "pga", externalId: null, name: "Collin Morikawa", city: "USA", abbreviation: "MOR", conference: "FedExCup", division: "PGA Tour", primaryColor: "#334155", secondaryColor: "#38BDF8", logoUrl: null, venue: "Pebble Beach", wins: 1, losses: 0, ties: 0, points: 3120, pct: 0.77, homeRecord: "10 Top10", awayRecord: "69.7 AVG", last10: "6-4", streak: "W1", goalDiff: 9, rank: 4, playoffNote: "Tour" },

  // WNBA (4 teams)
  { id: "wnba-nyl", leagueId: "wnba", externalId: "9", name: "Liberty", city: "New York", abbreviation: "NYL", conference: "Eastern", division: "WNBA", primaryColor: "#6ECEB2", secondaryColor: "#000000", logoUrl: null, venue: "Barclays Center", wins: 31, losses: 9, ties: 0, points: 0, pct: 0.775, homeRecord: "17-3", awayRecord: "14-6", last10: "8-2", streak: "W4", goalDiff: 8.4, rank: 1, playoffNote: "Playoffs" },
  { id: "wnba-min", leagueId: "wnba", externalId: "8", name: "Lynx", city: "Minnesota", abbreviation: "MIN", conference: "Western", division: "WNBA", primaryColor: "#236192", secondaryColor: "#78BE20", logoUrl: null, venue: "Target Center", wins: 29, losses: 11, ties: 0, points: 0, pct: 0.725, homeRecord: "16-4", awayRecord: "13-7", last10: "8-2", streak: "W3", goalDiff: 6.9, rank: 2, playoffNote: "Playoffs" },
  { id: "wnba-lva", leagueId: "wnba", externalId: "17", name: "Aces", city: "Las Vegas", abbreviation: "LVA", conference: "Western", division: "WNBA", primaryColor: "#000000", secondaryColor: "#C8102E", logoUrl: null, venue: "Michelob ULTRA Arena", wins: 27, losses: 13, ties: 0, points: 0, pct: 0.675, homeRecord: "14-6", awayRecord: "13-7", last10: "7-3", streak: "W2", goalDiff: 5.2, rank: 3, playoffNote: "Playoffs" },
  { id: "wnba-ind", leagueId: "wnba", externalId: "5", name: "Fever", city: "Indiana", abbreviation: "IND", conference: "Eastern", division: "WNBA", primaryColor: "#002D62", secondaryColor: "#E03A3E", logoUrl: null, venue: "Gainbridge Fieldhouse", wins: 22, losses: 18, ties: 0, points: 0, pct: 0.55, homeRecord: "12-8", awayRecord: "10-10", last10: "6-4", streak: "W1", goalDiff: 1.8, rank: 4, playoffNote: "Playoffs" },
];

export const EXTRA_PLAYERS = [
  // UCL
  { id: "p-ucl-mbappe", teamId: "ucl-rma", leagueId: "ucl", name: "Kylian Mbappe", number: "9", position: "FW", height: "6'0\"", weight: "165 lbs", age: 27, nationality: "France", avatarColor: "#00529F", isLeader: true, stats: { goals: 7, assists: 3, xg: 6.4, shots: 28, rating: 8.3 }, gameLog: makeLog(["vs BAY", "@ INT", "vs BVB", "@ PSG", "vs FCB", "vs MIL", "@ LIV", "vs ATL"], [1, 2, 1, 1, 0, 1, 1, 0], [0, 1, 0, 0, 1, 0, 1, 0], "G") },
  { id: "p-ucl-yamal", teamId: "ucl-fcb", leagueId: "ucl", name: "Lamine Yamal", number: "19", position: "RW", height: "5'11\"", weight: "152 lbs", age: 19, nationality: "Spain", avatarColor: "#A50044", isLeader: true, stats: { goals: 4, assists: 6, xg: 3.9, shots: 22, rating: 8.2 }, gameLog: makeLog(["vs PSG", "@ RMA", "vs BAY", "@ BVB", "vs INT", "vs BEN", "@ MON", "vs YBB"], [1, 0, 1, 0, 1, 1, 0, 0], [1, 1, 1, 1, 0, 1, 1, 0], "G") },
  // NHL
  { id: "p-nhl-mcdavid", teamId: "nhl-edm", leagueId: "nhl", name: "Connor McDavid", number: "97", position: "C", height: "6'1\"", weight: "193 lbs", age: 29, nationality: "Canada", avatarColor: "#041E42", isLeader: true, stats: { goals: 21, assists: 36, pts: 57, plusMinus: 18, sog: 118 }, gameLog: makeLog(["vs COL", "@ VGK", "vs FLA", "@ NYR", "vs TOR", "@ CGY", "vs VAN", "vs LAK"], [2, 1, 3, 1, 2, 0, 3, 2], [1, 1, 2, 0, 1, 0, 2, 1], "PTS") },
  { id: "p-nhl-mackinnon", teamId: "nhl-col", leagueId: "nhl", name: "Nathan MacKinnon", number: "29", position: "C", height: "6'0\"", weight: "200 lbs", age: 31, nationality: "Canada", avatarColor: "#6F263D", isLeader: true, stats: { goals: 19, assists: 35, pts: 54, plusMinus: 16, sog: 132 }, gameLog: makeLog(["@ EDM", "vs VGK", "@ FLA", "vs NYR", "@ TOR", "vs DAL", "vs WPG", "@ MIN"], [1, 3, 1, 2, 2, 1, 2, 1], [1, 1, 0, 1, 1, 1, 0, 1], "PTS") },
  { id: "p-nhl-matthews", teamId: "nhl-tor", leagueId: "nhl", name: "Auston Matthews", number: "34", position: "C", height: "6'3\"", weight: "215 lbs", age: 29, nationality: "USA", avatarColor: "#00205B", isLeader: false, stats: { goals: 26, assists: 19, pts: 45, plusMinus: 12, sog: 141 }, gameLog: makeLog(["vs FLA", "@ NYR", "@ EDM", "vs COL", "vs VGK", "vs MTL", "@ BOS", "vs BUF"], [2, 1, 1, 0, 2, 1, 2, 1], [1, 0, 1, 0, 1, 1, 1, 0], "PTS") },
  // Cricket
  { id: "p-ipl-kohli", teamId: "ipl-rcb", leagueId: "ipl", name: "Virat Kohli", number: "18", position: "BAT", height: "5'9\"", weight: "152 lbs", age: 38, nationality: "India", avatarColor: "#EC1C24", isLeader: true, stats: { runs: 612, sr: "154.2", avg: "55.6", wkts: 0, eco: "-" }, gameLog: makeLog(["vs MI", "@ CSK", "vs KKR", "@ SRH", "vs RR", "vs GT", "@ DC", "vs PBKS"], [74, 52, 88, 41, 67, 102, 48, 56], [4, 2, 6, 1, 3, 5, 2, 3], "RUNS") },
  { id: "p-ipl-bumrah", teamId: "ipl-mi", leagueId: "ipl", name: "Jasprit Bumrah", number: "93", position: "BOWL", height: "5'10\"", weight: "154 lbs", age: 33, nationality: "India", avatarColor: "#004BA0", isLeader: true, stats: { runs: 28, sr: "112.0", avg: "-", wkts: 21, eco: "6.18" }, gameLog: makeLog(["@ RCB", "vs CSK", "@ KKR", "vs SRH", "@ RR", "vs LSG", "vs DC", "@ GT"], [3, 2, 1, 3, 2, 4, 2, 1], [0, 0, 0, 0, 0, 0, 0, 0], "WKTS") },
  { id: "p-ipl-rohit", teamId: "ipl-mi", leagueId: "ipl", name: "Rohit Sharma", number: "45", position: "BAT", height: "5'9\"", weight: "158 lbs", age: 39, nationality: "India", avatarColor: "#004BA0", isLeader: false, stats: { runs: 486, sr: "149.8", avg: "40.5", wkts: 0, eco: "-" }, gameLog: makeLog(["@ RCB", "vs CSK", "@ KKR", "vs SRH", "@ RR", "vs LSG", "vs DC", "@ GT"], [62, 44, 71, 38, 29, 84, 51, 47], [4, 3, 5, 2, 1, 6, 3, 3], "RUNS") },
  // F1
  { id: "p-f1-norris", teamId: "f1-mcl", leagueId: "f1", name: "Lando Norris", number: "4", position: "DRV", height: "5'7\"", weight: "150 lbs", age: 27, nationality: "UK", avatarColor: "#FF8000", isLeader: true, stats: { pts: 248, wins: 5, podiums: 11, poles: 6 }, gameLog: makeLog(["BHR", "SAU", "AUS", "JPN", "MIA", "MON", "SIL", "MONZ"], [25, 18, 25, 18, 25, 15, 25, 18], [1, 2, 1, 2, 1, 3, 1, 2], "PTS") },
  { id: "p-f1-leclerc", teamId: "f1-fer", leagueId: "f1", name: "Charles Leclerc", number: "16", position: "DRV", height: "5'11\"", weight: "152 lbs", age: 29, nationality: "Monaco", avatarColor: "#E8002D", isLeader: true, stats: { pts: 226, wins: 4, podiums: 10, poles: 5 }, gameLog: makeLog(["BHR", "SAU", "AUS", "JPN", "MIA", "MON", "SIL", "MONZ"], [18, 15, 18, 12, 18, 25, 15, 25], [2, 3, 2, 4, 2, 1, 3, 1], "PTS") },
  { id: "p-f1-verstappen", teamId: "f1-rbr", leagueId: "f1", name: "Max Verstappen", number: "1", position: "DRV", height: "5'11\"", weight: "159 lbs", age: 29, nationality: "Netherlands", avatarColor: "#3671C6", isLeader: false, stats: { pts: 231, wins: 5, podiums: 9, poles: 5 }, gameLog: makeLog(["BHR", "SAU", "AUS", "JPN", "MIA", "MON", "SIL", "MONZ"], [15, 25, 12, 25, 15, 12, 18, 15], [3, 1, 4, 1, 3, 4, 2, 3], "PTS") },
  // UFC
  { id: "p-ufc-makhachev", teamId: "ufc-aka", leagueId: "ufc", name: "Islam Makhachev", number: "1", position: "LW", height: "5'10\"", weight: "155 lbs", age: 35, nationality: "Russia", avatarColor: "#DC2626", isLeader: true, stats: { record: "26-1", koSub: "69%", tdAvg: "3.4", sigStr: "59%" }, gameLog: makeLog(["UFC 280", "UFC 284", "UFC 294", "UFC 302", "UFC 311", "UFC 316", "UFC 320", "UFC 324"], [42, 64, 18, 86, 54, 48, 36, 72], [3, 4, 1, 5, 3, 2, 2, 4], "STR") },
  { id: "p-ufc-pereira", teamId: "ufc-chp", leagueId: "ufc", name: "Alex Pereira", number: "1", position: "LHW", height: "6'4\"", weight: "205 lbs", age: 39, nationality: "Brazil", avatarColor: "#16A34A", isLeader: false, stats: { record: "12-2", koSub: "83%", tdAvg: "0.2", sigStr: "63%" }, gameLog: makeLog(["UFC 281", "UFC 291", "UFC 295", "UFC 300", "UFC 303", "UFC 307", "UFC 313", "UFC 319"], [84, 38, 29, 14, 22, 68, 34, 45], [0, 0, 0, 0, 0, 0, 0, 0], "STR") },
  // Tennis
  { id: "p-atp-sinner", teamId: "atp-sin", leagueId: "atp", name: "Jannik Sinner", number: "1", position: "SGL", height: "6'3\"", weight: "170 lbs", age: 25, nationality: "Italy", avatarColor: "#EA580C", isLeader: true, stats: { record: "68-6", titles: 8, aces: 492, firstPct: "68%" }, gameLog: makeLog(["AO", "MIA", "RG", "WIM", "CIN", "USO", "SHA", "ATP"], [14, 11, 9, 12, 16, 13, 15, 12], [2, 1, 2, 3, 2, 1, 2, 1], "ACES") },
  { id: "p-atp-alcaraz", teamId: "atp-alc", leagueId: "atp", name: "Carlos Alcaraz", number: "2", position: "SGL", height: "6'0\"", weight: "163 lbs", age: 23, nationality: "Spain", avatarColor: "#EAB308", isLeader: false, stats: { record: "59-11", titles: 5, aces: 318, firstPct: "66%" }, gameLog: makeLog(["AO", "IW", "RG", "WIM", "OLY", "USO", "PEK", "ATP"], [9, 12, 11, 16, 10, 8, 13, 10], [3, 2, 2, 1, 2, 2, 1, 2], "ACES") },
  // Golf
  { id: "p-pga-scheffler", teamId: "pga-sch", leagueId: "pga", name: "Scottie Scheffler", number: "1", position: "PRO", height: "6'3\"", weight: "200 lbs", age: 30, nationality: "USA", avatarColor: "#15803D", isLeader: true, stats: { avg: "68.2", wins: 7, top10: 16, gir: "74.1%" }, gameLog: makeLog(["API", "TPC", "MAS", "RBC", "MEM", "TRV", "OLY", "TOUR"], [15, 20, 11, 19, 8, 18, 19, 30], [1, 1, 1, 1, 1, 1, 1, 1], "-PAR") },
  // WNBA
  { id: "p-wnba-clark", teamId: "wnba-ind", leagueId: "wnba", name: "Caitlin Clark", number: "22", position: "G", height: "6'0\"", weight: "155 lbs", age: 24, nationality: "USA", avatarColor: "#002D62", isLeader: true, stats: { ppg: 22.8, rpg: 5.9, apg: 9.2, fgPct: 43.4, games: 40 }, gameLog: makeLog(["vs NYL", "@ MIN", "vs LVA", "@ CON", "vs SEA", "@ PHO", "vs CHI", "vs DAL"], [24, 21, 28, 19, 25, 29, 22, 26], [10, 9, 11, 8, 12, 9, 8, 10], "PTS") },
  { id: "p-wnba-stewart", teamId: "wnba-nyl", leagueId: "wnba", name: "Breanna Stewart", number: "30", position: "F", height: "6'4\"", weight: "170 lbs", age: 32, nationality: "USA", avatarColor: "#6ECEB2", isLeader: false, stats: { ppg: 21.4, rpg: 8.8, apg: 3.7, fgPct: 47.2, games: 39 }, gameLog: makeLog(["@ IND", "vs MIN", "@ LVA", "vs CON", "@ SEA", "vs PHO", "@ CHI", "vs DAL"], [22, 25, 19, 23, 20, 26, 21, 24], [9, 11, 8, 10, 9, 8, 12, 9], "PTS") },
];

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

export const EXTRA_GAMES = [
  // UCL LIVE
  {
    id: "g-ucl-rma-bay",
    leagueId: "ucl",
    externalId: null,
    homeTeamId: "ucl-rma",
    awayTeamId: "ucl-bay",
    status: "live",
    homeScore: 2,
    awayScore: 1,
    period: 2,
    clock: "73'",
    startTime: hoursFromNow(-1.2),
    venue: "Santiago Bernabeu",
    broadcast: "Paramount+ / TNT",
    homeWinProb: 66,
    lineScores: { home: [1, 1], away: [0, 1] },
    teamStats: simpleStats([["Possession", 52, 48, "%"], ["Shots", 14, 11], ["On Target", 6, 4], ["Corners", 6, 5]]),
    playerStats: {
      home: [box("p-ucl-mbappe", "Kylian Mbappe", "9", "FW", "73'", "1", "1", "4", "8.6", "G", "A", "SH", "RTG")],
      away: [box("h-kane", "Harry Kane", "9", "FW", "73'", "1", "0", "3", "7.8", "G", "A", "SH", "RTG")],
    },
    source: "sim",
  },
  // NHL LIVE
  {
    id: "g-nhl-edm-fla",
    leagueId: "nhl",
    externalId: null,
    homeTeamId: "nhl-edm",
    awayTeamId: "nhl-fla",
    status: "live",
    homeScore: 3,
    awayScore: 2,
    period: 3,
    clock: "8:42",
    startTime: hoursFromNow(-1.9),
    venue: "Rogers Place",
    broadcast: "ESPN+ / Sportsnet",
    homeWinProb: 61,
    lineScores: { home: [1, 1, 1], away: [0, 2, 0] },
    teamStats: simpleStats([["Shots on Goal", 31, 28], ["Power Play Goals", 1, 1], ["Hits", 22, 26], ["Faceoff %", 54, 46, "%"]]),
    playerStats: {
      home: [box("p-nhl-mcdavid", "Connor McDavid", "97", "C", "18:45", "1", "2", "3", "5", "G", "A", "PTS", "SOG")],
      away: [box("m-tkachuk", "Matthew Tkachuk", "19", "LW", "17:30", "1", "1", "2", "4", "G", "A", "PTS", "SOG")],
    },
    source: "sim",
  },
  // Cricket IPL LIVE
  {
    id: "g-ipl-mi-rcb",
    leagueId: "ipl",
    externalId: null,
    homeTeamId: "ipl-mi",
    awayTeamId: "ipl-rcb",
    status: "live",
    homeScore: 168,
    awayScore: 162,
    period: 2,
    clock: "17.4 OV",
    startTime: hoursFromNow(-2.8),
    venue: "Wankhede Stadium",
    broadcast: "JioCinema / Willow",
    homeWinProb: 64,
    lineScores: { home: [168], away: [162] },
    teamStats: simpleStats([["Run Rate", 9.5, 8.1], ["Boundaries (4s)", 16, 14], ["Sixes (6s)", 9, 8], ["Wickets Lost", 4, 7]]),
    playerStats: {
      home: [
        box("p-ipl-rohit", "Rohit Sharma", "45", "BAT", "39 B", "64", "7", "3", "164", "R", "4s", "6s", "SR"),
        box("p-ipl-bumrah", "Jasprit Bumrah", "93", "BOWL", "4 OV", "3", "24", "6.0", "1", "W", "RC", "ECO", "MDN"),
      ],
      away: [
        box("p-ipl-kohli", "Virat Kohli", "18", "BAT", "48 B", "72", "8", "2", "150", "R", "4s", "6s", "SR"),
      ],
    },
    source: "sim",
  },
  // Formula 1 LIVE
  {
    id: "g-f1-mcl-fer",
    leagueId: "f1",
    externalId: null,
    homeTeamId: "f1-mcl",
    awayTeamId: "f1-fer",
    status: "live",
    homeScore: 43,
    awayScore: 36,
    period: 42,
    clock: "LAP 42/58",
    startTime: hoursFromNow(-1.1),
    venue: "Silverstone Circuit",
    broadcast: "F1 TV / ESPN",
    homeWinProb: 62,
    lineScores: { home: [18, 25], away: [16, 20] },
    teamStats: simpleStats([["Avg Lap (s)", 88, 89], ["Pit Stops", 2, 2], ["Top Speed (km/h)", 331, 329], ["Overtakes", 7, 5]]),
    playerStats: {
      home: [box("p-f1-norris", "Lando Norris", "4", "DRV", "P1", "1:28.1", "+0.0", "2", "25", "BEST", "GAP", "PIT", "PTS")],
      away: [box("p-f1-leclerc", "Charles Leclerc", "16", "DRV", "P2", "1:28.3", "+1.4", "2", "18", "BEST", "GAP", "PIT", "PTS")],
    },
    source: "sim",
  },
  // UFC LIVE
  {
    id: "g-ufc-aka-chp",
    leagueId: "ufc",
    externalId: null,
    homeTeamId: "ufc-aka",
    awayTeamId: "ufc-chp",
    status: "live",
    homeScore: 39,
    awayScore: 37,
    period: 4,
    clock: "2:55",
    startTime: hoursFromNow(-0.5),
    venue: "T-Mobile Arena",
    broadcast: "ESPN+ PPV",
    homeWinProb: 63,
    lineScores: { home: [10, 10, 9, 10], away: [9, 9, 10, 9] },
    teamStats: simpleStats([["Sig. Strikes", 68, 54], ["Takedowns", 4, 1], ["Control Time (m)", 9, 2], ["Accuracy %", 58, 49, "%"]]),
    playerStats: {
      home: [box("p-ufc-makhachev", "Islam Makhachev", "1", "LW", "R4", "68", "4", "9:12", "58%", "STR", "TD", "CTRL", "ACC")],
      away: [box("p-ufc-pereira", "Alex Pereira", "1", "LHW", "R4", "54", "1", "2:08", "49%", "STR", "TD", "CTRL", "ACC")],
    },
    source: "sim",
  },
  // ATP Tennis LIVE
  {
    id: "g-atp-sin-alc",
    leagueId: "atp",
    externalId: null,
    homeTeamId: "atp-sin",
    awayTeamId: "atp-alc",
    status: "live",
    homeScore: 2,
    awayScore: 1,
    period: 4,
    clock: "SET 4 · 5-4",
    startTime: hoursFromNow(-2.1),
    venue: "Rod Laver Arena",
    broadcast: "Tennis Channel / ESPN",
    homeWinProb: 68,
    lineScores: { home: [6, 4, 7, 5], away: [4, 6, 6, 4] },
    teamStats: simpleStats([["Aces", 14, 10], ["1st Serve %", 69, 65, "%"], ["Winners", 41, 38], ["Break Pts Won", 4, 3]]),
    playerStats: {
      home: [box("p-atp-sinner", "Jannik Sinner", "1", "SGL", "3:12", "14", "41", "69%", "4", "ACE", "WIN", "1ST", "BP")],
      away: [box("p-atp-alcaraz", "Carlos Alcaraz", "2", "SGL", "3:12", "10", "38", "65%", "3", "ACE", "WIN", "1ST", "BP")],
    },
    source: "sim",
  },
  // PGA Golf LIVE
  {
    id: "g-pga-sch-mci",
    leagueId: "pga",
    externalId: null,
    homeTeamId: "pga-sch",
    awayTeamId: "pga-mci",
    status: "live",
    homeScore: 14,
    awayScore: 12,
    period: 4,
    clock: "THRU 15",
    startTime: hoursFromNow(-3.0),
    venue: "Augusta National",
    broadcast: "CBS / Golf Channel",
    homeWinProb: 70,
    lineScores: { home: [4, 3, 4, 3], away: [3, 4, 2, 3] },
    teamStats: simpleStats([["Birdies", 18, 16], ["Greens in Reg %", 78, 72, "%"], ["Fairways Hit %", 71, 66, "%"], ["Avg Drive (yds)", 306, 319]]),
    playerStats: {
      home: [box("p-pga-scheffler", "Scottie Scheffler", "1", "PRO", "THRU 15", "-14", "18", "78%", "306", "TOT", "BRD", "GIR", "DRV")],
      away: [box("p-pga-mci", "Rory McIlroy", "3", "PRO", "THRU 15", "-12", "16", "72%", "319", "TOT", "BRD", "GIR", "DRV")],
    },
    source: "sim",
  },
  // WNBA LIVE
  {
    id: "g-wnba-nyl-ind",
    leagueId: "wnba",
    externalId: null,
    homeTeamId: "wnba-nyl",
    awayTeamId: "wnba-ind",
    status: "live",
    homeScore: 72,
    awayScore: 70,
    period: 4,
    clock: "3:44",
    startTime: hoursFromNow(-1.5),
    venue: "Barclays Center",
    broadcast: "ESPN / ABC",
    homeWinProb: 57,
    lineScores: { home: [19, 18, 21, 14], away: [20, 17, 18, 15] },
    teamStats: simpleStats([["Field Goal %", 48, 45, "%"], ["3-Point %", 39, 41, "%"], ["Rebounds", 34, 31], ["Assists", 22, 24]]),
    playerStats: {
      home: [box("p-wnba-stewart", "Breanna Stewart", "30", "F", "32:10", "24", "9", "4", "9-17", "PTS", "REB", "AST", "FG")],
      away: [box("p-wnba-clark", "Caitlin Clark", "22", "G", "34:02", "26", "5", "10", "8-18", "PTS", "REB", "AST", "FG")],
    },
    source: "sim",
  },

  // Upcoming extra games across new sports
  { id: "g-nhl-col-tor", leagueId: "nhl", externalId: null, homeTeamId: "nhl-col", awayTeamId: "nhl-tor", status: "scheduled", homeScore: 0, awayScore: 0, period: 0, clock: "PRE", startTime: hoursFromNow(6), venue: "Ball Arena", broadcast: "ESPN+", homeWinProb: 55, lineScores: { home: [], away: [] }, teamStats: [], playerStats: { home: [], away: [] }, source: "sim" },
  { id: "g-ipl-csk-kkr", leagueId: "ipl", externalId: null, homeTeamId: "ipl-csk", awayTeamId: "ipl-kkr", status: "scheduled", homeScore: 0, awayScore: 0, period: 0, clock: "PRE", startTime: hoursFromNow(18), venue: "M. A. Chidambaram", broadcast: "JioCinema", homeWinProb: 54, lineScores: { home: [], away: [] }, teamStats: [], playerStats: { home: [], away: [] }, source: "sim" },
  { id: "g-ucl-fcb-int", leagueId: "ucl", externalId: null, homeTeamId: "ucl-fcb", awayTeamId: "ucl-int", status: "scheduled", homeScore: 0, awayScore: 0, period: 0, clock: "PRE", startTime: hoursFromNow(28), venue: "Spotify Camp Nou", broadcast: "Paramount+", homeWinProb: 57, lineScores: { home: [], away: [] }, teamStats: [], playerStats: { home: [], away: [] }, source: "sim" },
  { id: "g-wnba-min-lva", leagueId: "wnba", externalId: null, homeTeamId: "wnba-min", awayTeamId: "wnba-lva", status: "scheduled", homeScore: 0, awayScore: 0, period: 0, clock: "PRE", startTime: hoursFromNow(30), venue: "Target Center", broadcast: "WNBA League Pass", homeWinProb: 52, lineScores: { home: [], away: [] }, teamStats: [], playerStats: { home: [], away: [] }, source: "sim" },
];

export const EXTRA_PLAY_BY_PLAY = [
  { gameId: "g-ucl-rma-bay", sequence: 1, period: 2, clock: "73'", teamId: "ucl-rma", eventType: "goal", headline: "GOAL — Mbappe Counter!", description: "Kylian Mbappe races clear on the break and slots calmly past Neuer.", homeScore: 2, awayScore: 1, isScoring: true },
  { gameId: "g-nhl-edm-fla", sequence: 1, period: 3, clock: "8:42", teamId: "nhl-edm", eventType: "score", headline: "Power Play Goal — McDavid!", description: "Connor McDavid roofs a wrister from the right circle off the faceoff.", homeScore: 3, awayScore: 2, isScoring: true },
  { gameId: "g-ipl-mi-rcb", sequence: 1, period: 2, clock: "17.4 OV", teamId: "ipl-mi", eventType: "score", headline: "SIX! Massive Hit!", description: "Slogged cleanly over deep mid-wicket for a 94m six into the stands!", homeScore: 168, awayScore: 162, isScoring: true },
  { gameId: "g-f1-mcl-fer", sequence: 1, period: 42, clock: "LAP 42", teamId: "f1-mcl", eventType: "info", headline: "Fastest Lap — Norris", description: "Lando Norris sets a purple sector 2 and pulls a 1.4s DRS gap over Leclerc.", homeScore: 43, awayScore: 36, isScoring: false },
  { gameId: "g-ufc-aka-chp", sequence: 1, period: 4, clock: "2:55", teamId: "ufc-aka", eventType: "score", headline: "Takedown Secured!", description: "Clean single-leg entry against the fence with dominant top control.", homeScore: 39, awayScore: 37, isScoring: true },
  { gameId: "g-atp-sin-alc", sequence: 1, period: 4, clock: "SET 4", teamId: "atp-sin", eventType: "score", headline: "ACE Down the T!", description: "Jannik Sinner hammers a 134 mph ace to hold serve and move to 5-4.", homeScore: 2, awayScore: 1, isScoring: true },
  { gameId: "g-pga-sch-mci", sequence: 1, period: 4, clock: "HOLE 15", teamId: "pga-sch", eventType: "score", headline: "BIRDIE on Par 5!", description: "Scottie Scheffler drains an 18-foot curling birdie putt to move to -14.", homeScore: 14, awayScore: 12, isScoring: true },
  { gameId: "g-wnba-nyl-ind", sequence: 1, period: 4, clock: "3:44", teamId: "wnba-ind", eventType: "score", headline: "Clark Deep Logo 3!", description: "Caitlin Clark pulls up from 29 feet and drills a clutch three-pointer.", homeScore: 72, awayScore: 70, isScoring: true },
];
