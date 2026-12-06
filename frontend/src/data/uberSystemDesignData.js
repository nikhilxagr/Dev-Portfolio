/**
 * Uber System Design Architecture — Simplified Engineering Notes
 * Plain, direct engineering language without filler or fluff.
 */

export const UBER_ARTICLE_SECTIONS = [
  { id: "overview", label: "1. Architecture Shift" },
  { id: "requirements", label: "2. Requirements" },
  { id: "capacity", label: "3. Traffic & Storage Math" },
  { id: "ride-workflow", label: "4. Ride State Workflow" },
  { id: "dispatch-disco", label: "5. DISCO, S2 & Ringpop" },
  { id: "maps-eta", label: "6. Maps, Pickups & ETA" },
  { id: "hld-architecture", label: "7. Services & Storage" },
  { id: "uml-data-model", label: "8. UML & Database Schema" },
  { id: "failover-testing", label: "9. Failover & Testing" },
  { id: "faq", label: "10. Common Questions" },
];

export const UBER_RIDE_STATES = [
  {
    step: "01",
    state: "Request Ride",
    actor: "Rider App",
    summary:
      "The rider picks a pickup and drop point over a WebSocket connection. Demand service forwards the rider's S2 cell ID, seat count, and ride type (standard or pool) to DISCO.",
  },
  {
    step: "02",
    state: "Driver Found",
    actor: "DISCO",
    summary:
      "DISCO queries Supply workers for nearby 3 km S2 cells, filters cabs that match the rider's requirements, and sorts drivers by actual road ETA rather than straight-line distance.",
  },
  {
    step: "03",
    state: "Ride Accepted",
    actor: "Driver App",
    summary:
      "The highest-ranked available driver accepts the request. The trip moves into an accepted state and live GPS updates stream to the rider.",
  },
  {
    step: "04",
    state: "Trip Started",
    actor: "Driver & GPS",
    summary:
      "Once the driver reaches the pickup pin and starts the trip, GPS pings continue every 4 seconds to refresh route ETA, traffic estimates, and state digests.",
  },
  {
    step: "05",
    state: "Trip Completed",
    actor: "Trip Service",
    summary:
      "At drop-off, the trip closes, final distance and time calculate the fare, and completion events publish asynchronously to billing and analytics queues.",
  },
  {
    step: "06",
    state: "Collect Payment & Rate",
    actor: "Payment & Rider",
    summary:
      "Payment service charges the selected method, sends notifications, and records rider/driver ratings in the ratings table.",
  },
];

export const UBER_SYSTEM_ARTICLE = {
  id: "uber-system-design",
  slug: "uber-system-design",
  title: "Uber System Design Architecture: DISCO, S2 Cells, HLD & UML",
  shortTitle: "Uber System Design Architecture",
  subtitle:
    "How ride-sharing systems match riders and nearby cabs in real time, calculate road-network ETAs, scale across cities, and recover when a data center goes down.",
  publishedDate: "Dec 2026",
  isoDate: "2026-12-07T01:30:00+05:30",
  readingTime: "7 min read",
  author: "Nikhil Agrahari",

  overview: {
    paragraphs: [
      "From the user's side, booking a ride takes two taps: set a pickup pin, check the fare and ETA, and watch a driver head toward you. Under the hood, the backend has to track hundreds of thousands of moving vehicles, compute road ETAs quickly, and match Supply with Demand without dropping active trips.",
      "Before 2014, Uber ran as a single Python monolith backed by SQLAlchemy and one database. That worked well for a few cities, but adding regions, features, and new verticals like delivery made one shared codebase a bottleneck. After 2014, Uber split into a Service-Oriented Architecture (SOA) around dedicated services for Supply, Demand, Dispatch (DISCO), Trips, Payments, and Notifications.",
    ],
    comparison: [
      { phase: "Pre-2014", model: "Monolith (Python + SQLAlchemy)", scope: "Single backend, single database, suited for early single-city launches." },
      { phase: "Post-2014", model: "Service-Oriented Architecture", scope: "Independent Supply, Demand, Dispatch, Payment, and Notification services for global scale." },
    ],
  },

  requirements: {
    functional: [
      "Display nearby available cabs with minimum price and accurate ETA.",
      "Let riders book a cab to their chosen destination.",
      "Show the assigned driver's live location on the map.",
      "Allow riders to cancel an active ride whenever needed.",
    ],
    nonFunctional: [
      { name: "High Availability", detail: "The dispatch path must stay online even if servers or data centers fail." },
      { name: "High Reliability", detail: "Active rides and payments cannot lose state mid-trip." },
      { name: "High Scalability", detail: "Adding new cities should only require spinning up more shard workers." },
      { name: "Low Latency", detail: "Location updates, cab filtering, and ETAs must resolve within milliseconds." },
    ],
  },

  capacity: {
    headlineMetrics: [
      { label: "Active Users", value: "5M" },
      { label: "Active Drivers", value: "200K" },
      { label: "Daily Rides", value: "1M" },
      { label: "Average Throughput", value: "~58 RPS" },
      { label: "Daily Log Storage", value: "~2.32 GB" },
    ],
    explanation:
      "Assuming 5 million active users perform an average of 5 actions each day, the system handles 5 million daily requests (5,000,000 / 86,400 = ~58 RPS on average, with higher rush-hour spikes). At roughly 500 bytes per message payload, daily message storage comes out to around 2.32 GB per day.",
  },

  dispatchSteps: [
    {
      index: "01",
      title: "Google S2 Library for Spherical Maps",
      body:
        "Because the Earth is curved, computing nearby distances directly with latitude and longitude is slow across large tables. Google's S2 geometry library divides the map into tiny ~3 km cells and gives every cell a unique ID. To find cabs within a 3 km radius, DISCO draws a circle and grabs only the overlapping cell IDs.",
    },
    {
      index: "02",
      title: "Supply Service (Cabs Streaming GPS)",
      body:
        "Every active cab sends its latitude and longitude once every 4 seconds through a Web Application Firewall (WAF) and load balancer into Apache Kafka REST APIs. Kafka passes updates into worker memory, databases, and DISCO, while also tracking vehicle type, seat capacity, occupied seats, child car-seats, and wheelchair access.",
    },
    {
      index: "03",
      title: "Demand Service (Rider WebSockets)",
      body:
        "Riders connect over persistent WebSockets. Demand sends the rider's current S2 cell ID along with preferences (number of seats, car type, or pool ride) directly to Supply and DISCO.",
    },
    {
      index: "04",
      title: "DISCO Sharding & Ringpop Scaling (Node.js)",
      body:
        "DISCO uses each S2 cell ID as a sharding key across distributed Node.js servers (for example, 12 cells spread across 6 regional servers, 2 cells each). Uber's open-source Ringpop manages cluster scaling using three pieces: consistent hashing for shard assignment, RPC for server-to-server calls, and the SWIM gossip protocol so nodes automatically detect peers joining or leaving and rebalance cell traffic.",
    },
  ],

  mapsAndEta: {
    regions: [
      { grade: "Grade A", coverage: "Urban centers and commute zones carrying ~90% of traffic (requires highest map accuracy)." },
      { grade: "Grade B", coverage: "Rural and suburban areas with lower trip volume." },
      { grade: "Grade AB", coverage: "Combined union of Grade A and Grade B subregions." },
      { grade: "Grade C", coverage: "Highway corridors connecting city territories." },
    ],
    paragraphs: [
      "Uber originally relied on Mapbox and later moved to Google Maps APIs for map rendering and baseline routing. To keep maps accurate, Trace Coverage overlays historic GPS traces from completed rides onto existing road maps to catch missing streets or wrong geometry.",
      "For large venues like airports, colleges, and stadiums, picking the right curb matters. Uber uses machine learning in three steps: Identify historic pickup and drop-off pins, Compute distances between candidate pins, and Set the closest practical access point on the map.",
      "ETAs are always calculated by actual road travel time, not air distance. DISCO considers both idle cabs and nearby cabs about to drop off a passenger. The road network acts as a weighted graph (intersections as nodes, roads as edges weighted by traffic speed, one-way rules, turn costs, and speed limits) solved with Dijkstra's algorithm and OSRM (Open Source Routing Machine) using contraction hierarchies.",
    ],
  },

  hldAndStorage: {
    services: [
      { name: "Customer Service", detail: "Manages rider profiles, preferences, and authentication." },
      { name: "Driver Service", detail: "Handles driver identity, verification, and vehicle details." },
      { name: "Payment Service", detail: "Processes trip billing, payment methods, and payouts." },
      { name: "Notification Service", detail: "Sends real-time ride alerts and push notifications." },
    ],
    storageRows: [
      { tech: "Schemaless (MySQL-backed)", use: "Uber's distributed column store built over MySQL shards for long-term trip persistence." },
      { tech: "Redis + Twemproxy", use: "High-speed caching and queuing layer scaled behind Twemproxy and custom clustering." },
      { tech: "Riak & Cassandra", use: "Horizontally scalable NoSQL stores handling heavy 4-second GPS writes with zero planned downtime." },
    ],
    analytics:
      "Multiple Apache Kafka clusters collect live and historical logs, archiving older streams to Hadoop and indexing searchable metrics into Elasticsearch with Kibana/Grafana. Teams use this pipeline for HTTP API monitoring, ratings, promo tracking, payment fraud checks, driver incentive abuse, and account-takeover detection.",
  },

  failoverAndTesting: {
    failover:
      "Maintaining hot synchronized replicas across data centers is expensive. Instead, every time a driver app talks to DISCO, DISCO attaches an encrypted state digest containing the current trip state. If a primary data center goes offline, the backup DISCO simply requests those encrypted digests from active driver phones and restores trip state without dropping rides.",
    tests: [
      { name: "Functional", scope: "Booking, live tracking, cancellations, no-cab zones, and payment flows." },
      { name: "Load & Scale", scope: "High RPS dispatch spikes, Kafka lag, and Ringpop node add/remove rebalancing." },
      { name: "Geospatial & ETA", scope: "S2 3 km radius accuracy, road-graph edge constraints, and OSRM routing speed." },
      { name: "Failover & Security", scope: "Encrypted state-digest recovery, WebSocket/API auth, and penetration checks." },
    ],
  },

  diagrams: {
    rideWorkflow: {
      src: "/images/system-design/uber-ride-workflow.webp",
      alt: "Uber ride lifecycle state flow diagram showing Request Ride, Driver Found, Ride Accepted, Trip Started, Trip Completed, Collect Payment, Rate Driver, Cancelled, and Ride Denied",
      caption: "Ride state lifecycle from initial Request Ride through payment and rating, including Cancellation and Ride Denied paths.",
    },
    discoRing: {
      src: "/images/system-design/uber-disco-geo-sharding.webp",
      alt: "Uber DISCO dispatch system routing Supply and Demand across geo cell consistent hashing ring",
      caption: "DISCO routes Supply updates and Demand lookups across S2 geo-cells mapped onto a consistent hashing ring.",
    },
    pickupAccuracy: {
      src: "/images/system-design/uber-pickup-point-accuracy.webp",
      alt: "Three-step preferred pickup access point refinement showing Identify, Compute, and Set",
      caption: "Three-step pickup accuracy flow (Identify, Compute, Set) to snap pins to optimal venue access points.",
    },
    hldServices: {
      src: "/images/system-design/uber-hld-services.webp",
      alt: "Uber High-Level Design architecture connecting Customer, Driver, Payment, and Notification services with Database, Data Model, Analytics, and Bottlenecks",
      caption: "High-level service architecture linking Customer, Driver, Payment, and Notification services to storage and analytics.",
    },
    umlDiagram: {
      src: "/images/system-design/uber-uml-class-diagram.webp",
      alt: "Uber Low-Level Design UML class diagram showing Trip, RideRequest, Payment, Rider, Driver, User, Vehicle, and Location",
      caption: "Low-level UML class diagram separating User, Rider, Driver, Vehicle, Location, RideRequest, Trip, and Payment.",
    },
    dataModel: {
      src: "/images/system-design/uber-data-model.webp",
      alt: "Uber database schema ER diagram showing cabs, drivers, customers, trips, payments, and ratings",
      caption: "Database schema relationships across customers, drivers, cabs, trips, payments, and ratings.",
    },
  },

  faqs: [
    {
      question: "How does Uber find nearby drivers quickly without scanning every car?",
      answer:
        "Google S2 splits maps into ~3 km cells with unique cell IDs. DISCO checks only the S2 cells inside the rider's 3 km search circle and queries the Node.js shard assigned to those cell IDs via Ringpop consistent hashing.",
    },
    {
      question: "How often do cabs send location updates?",
      answer:
        "Active cabs send GPS coordinates every 4 seconds through a WAF and load balancer into Kafka REST APIs, updating worker memory, databases, and DISCO.",
    },
    {
      question: "How does Uber recover from a data center outage without cross-DC database sync?",
      answer:
        "DISCO sends an encrypted state digest of the trip to the driver's phone during API calls. If the primary data center fails, the backup DISCO collects those digests from active driver apps to rebuild ongoing trip state.",
    },
    {
      question: "Why did Uber move away from a single PostgreSQL database?",
      answer:
        "Four-second GPS pings across hundreds of thousands of drivers create heavy continuous write load. Uber adopted horizontally scalable storage including Schemaless (on MySQL shards), Redis with Twemproxy, Riak, and Cassandra.",
    },
  ],
};
