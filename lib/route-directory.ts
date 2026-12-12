// Route directory: the single list behind the /services/routes hub and the
// related-route links shown on every route page.

export type RouteLink = { name: string; description: string; href: string };

export const airportRoutes: RouteLink[] = [
  {
    name: 'JFK to Manhattan',
    description: 'JFK arrivals meet & greet, flat rate, flight tracking',
    href: '/services/routes/jfk-to-manhattan-black-car-service',
  },
  {
    name: 'Manhattan to JFK',
    description: 'Door-to-terminal, all neighborhoods, on-time guaranteed',
    href: '/services/routes/manhattan-to-jfk-black-car-service',
  },
  {
    name: 'LGA to Manhattan',
    description: 'LaGuardia arrivals, fastest route to Midtown',
    href: '/services/routes/lga-to-manhattan-black-car-service',
  },
  {
    name: 'Manhattan to LGA',
    description: 'Hotel & office pickup, all LGA terminals',
    href: '/services/routes/manhattan-to-lga-black-car-service',
  },
  {
    name: 'EWR to Manhattan',
    description: 'Newark Airport arrivals, direct to NYC, flat rate',
    href: '/services/routes/ewr-to-manhattan-black-car-service',
  },
  {
    name: 'Manhattan to EWR',
    description: 'Departures to Newark Airport, no surge pricing',
    href: '/services/routes/manhattan-to-ewr-black-car-service',
  },
  {
    name: 'Brooklyn to JFK',
    description: 'Direct via Belt Parkway, all Brooklyn neighborhoods',
    href: '/services/routes/brooklyn-to-jfk-black-car-service',
  },
  {
    name: 'Queens to JFK',
    description: 'Close-in Queens transfer, flat rate, no detours',
    href: '/services/routes/queens-to-jfk-black-car-service',
  },
  {
    name: 'Queens to LGA',
    description: 'Queens neighborhoods to LaGuardia, fast and direct',
    href: '/services/routes/queens-to-lga-black-car-service',
  },
  {
    name: 'Bronx to JFK',
    description: 'Bronx door pickup to JFK, flat rate, on-time',
    href: '/services/routes/bronx-to-jfk-black-car-service',
  },
  {
    name: 'Staten Island to JFK',
    description: 'Via Verrazano, direct and comfortable',
    href: '/services/routes/staten-island-to-jfk-black-car-service',
  },
  {
    name: 'Midtown to JFK',
    description: 'Hotel, office & corporate departure service',
    href: '/services/routes/midtown-to-jfk-black-car-service',
  },
  {
    name: 'Upper East Side to JFK',
    description: 'Residential & luxury building pickup to JFK',
    href: '/services/routes/upper-east-side-to-jfk-black-car-service',
  },
  {
    name: 'JFK to Brooklyn',
    description: 'Arrivals direct to all Brooklyn destinations',
    href: '/services/routes/jfk-to-brooklyn',
  },
  {
    name: 'JFK to Queens',
    description: 'JFK arrivals to Queens neighborhoods, flat rate',
    href: '/services/routes/jfk-to-queens-black-car-service',
  },
  {
    name: 'JFK to Westchester',
    description: 'JFK to White Plains, Scarsdale, and beyond',
    href: '/services/routes/jfk-to-westchester-car-service',
  },
  {
    name: 'JFK to Long Island',
    description: 'Nassau & Suffolk County from JFK, flat rate',
    href: '/services/routes/jfk-to-long-island-car-service',
  },
  {
    name: 'LGA to Brooklyn',
    description: 'LaGuardia arrivals to Brooklyn, no surge pricing',
    href: '/services/routes/lga-to-brooklyn-black-car-service',
  },
  {
    name: 'EWR to Brooklyn',
    description: 'Newark Airport to Brooklyn, direct and comfortable',
    href: '/services/routes/ewr-to-brooklyn-black-car-service',
  },
  {
    name: 'LGA to Queens',
    description: 'LaGuardia arrivals to all Queens neighborhoods',
    href: '/services/routes/lga-to-queens-black-car-service',
  },
  {
    name: 'JFK to Midtown Manhattan',
    description: 'Times Square, Park Ave, Grand Central — flat rate',
    href: '/services/routes/jfk-to-midtown-manhattan-black-car-service',
  },
  {
    name: 'JFK to Upper East Side',
    description: 'Park Ave, 5th Ave, Carnegie Hill from JFK arrivals',
    href: '/services/routes/jfk-to-upper-east-side-car-service',
  },
  {
    name: 'EWR to Long Island',
    description: 'Newark to Nassau & Suffolk County, all tolls included',
    href: '/services/routes/ewr-to-long-island-car-service',
  },
  {
    name: 'LGA to Long Island',
    description: 'LaGuardia to Nassau & Suffolk County, direct flat rate',
    href: '/services/routes/lga-to-long-island-car-service',
  },
  {
    name: 'LGA to Westchester',
    description: 'LaGuardia to White Plains, Scarsdale, Rye, and beyond',
    href: '/services/routes/lga-to-westchester-car-service',
  },
  {
    name: 'EWR to Queens',
    description: 'Newark Airport to Astoria, Flushing, Jamaica — tolls included',
    href: '/services/routes/ewr-to-queens-car-service',
  },
  {
    name: 'Wall Street to JFK',
    description: 'FiDi & downtown offices to JFK — early departures, flat rate',
    href: '/services/routes/wall-street-to-jfk-car-service',
  },
  {
    name: 'Park Avenue to JFK',
    description: 'Midtown corporate & residential Park Ave pickups to JFK',
    href: '/services/routes/park-avenue-to-jfk-car-service',
  },
  {
    name: 'Midtown to LGA',
    description: 'Hotel & office pickups across Midtown to LaGuardia',
    href: '/services/routes/midtown-to-lga-black-car-service',
  },
  {
    name: 'Midtown to EWR',
    description: 'Midtown to Newark Airport via Lincoln Tunnel, tolls included',
    href: '/services/routes/midtown-to-ewr-black-car-service',
  },
];

export const cityRoutes: RouteLink[] = [
  {
    name: 'Manhattan to Brooklyn',
    description: 'Borough-to-borough black car, anytime, flat rate',
    href: '/services/routes/manhattan-to-brooklyn',
  },
  {
    name: 'Brooklyn to Manhattan',
    description: 'All Brooklyn zip codes to Manhattan, on demand',
    href: '/services/routes/brooklyn-to-manhattan-black-car-service',
  },
  {
    name: 'Bronx to Manhattan',
    description: 'Riverdale, Fordham, Grand Concourse to Midtown — flat rate',
    href: '/services/routes/bronx-to-manhattan-black-car-service',
  },
  {
    name: 'Queens to Manhattan',
    description: 'Astoria, LIC, Flushing, Forest Hills — direct to Midtown',
    href: '/services/routes/queens-to-manhattan-black-car-service',
  },
  {
    name: 'Staten Island to Manhattan',
    description: 'Residential and corporate rides to Manhattan',
    href: '/services/routes/staten-island-to-manhattan-black-car-service',
  },
  {
    name: 'NYC to Westchester',
    description: 'Manhattan and boroughs to Westchester County',
    href: '/services/routes/nyc-to-westchester-car-service',
  },
  {
    name: 'Manhattan to Hamptons',
    description: 'Luxury transfers to the Hamptons, East End Long Island',
    href: '/services/routes/manhattan-to-hamptons-car-service',
  },
  {
    name: 'Manhattan to Connecticut',
    description: 'Greenwich, Stamford, Westport — all CT tolls included',
    href: '/services/routes/manhattan-to-connecticut-car-service',
  },
  {
    name: 'JFK to Long Island',
    description: 'Nassau & Suffolk County from JFK, direct door-to-door',
    href: '/services/routes/jfk-to-long-island-car-service',
  },
];

/** Long-distance and private-aviation routes (shown as a compact list on the hub). */
export const specialRoutes: { href: string; title: string }[] = [
  { href: '/services/routes/nyc-to-boston', title: 'NYC to Boston Car Service' },
  { href: '/services/routes/nyc-to-philadelphia', title: 'NYC to Philadelphia Car Service' },
  { href: '/services/routes/nyc-to-washington-dc', title: 'NYC to Washington DC Car Service' },
  { href: '/services/routes/nyc-to-princeton-nj-car-service', title: 'NYC to Princeton, NJ' },
  { href: '/services/routes/manhattan-to-teterboro-black-car-service', title: 'Manhattan to Teterboro (TEB)' },
  { href: '/services/routes/teterboro-to-manhattan-black-car-service', title: 'Teterboro to Manhattan' },
  { href: '/services/routes/teterboro-to-new-jersey-car-service', title: 'Teterboro to New Jersey' },
  { href: '/services/routes/brooklyn-to-teterboro-car-service', title: 'Brooklyn to Teterboro (TEB)' },
  { href: '/services/routes/queens-bronx-to-teterboro-car-service', title: 'Queens & Bronx to Teterboro' },
  { href: '/services/routes/long-island-to-teterboro-car-service', title: 'Long Island to Teterboro' },
  { href: '/services/routes/connecticut-to-teterboro-car-service', title: 'Connecticut to Teterboro' },
  { href: '/services/routes/westchester-to-teterboro-car-service', title: 'Westchester to Teterboro' },
  { href: '/services/routes/new-jersey-to-teterboro-car-service', title: 'New Jersey to Teterboro' },
];
