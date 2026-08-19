// Mock Data for SHAWTY URL Shortener & Analytics

export const INITIAL_URLS = [
  {
    id: "tech-con-2",
    originalUrl: "https://www.extremelylongurl.com/conference/2024/tech-summit-keynote-registration?ref=newsletter_october&utm_source=twitter&utm_medium=social",
    shortUrl: "https://snapurl.co/tech-conf-2",
    shortCode: "tech-conf-2",
    clicks: 1402,
    clicksGrowth: "+12% this week",
    createdAt: "2023-10-24",
    lastAccessed: "2 mins ago",
    sources: [
      { name: "Twitter / X", percentage: 42, clicks: 588 },
      { name: "Newsletter", percentage: 28, clicks: 392 },
      { name: "Direct", percentage: 15, clicks: 210 },
      { name: "Organic Search", percentage: 15, clicks: 212 }
    ],
    clickHistory: [
      { day: "Mon", clicks: 120 },
      { day: "Tue", clicks: 240 },
      { day: "Wed", clicks: 180 },
      { day: "Thu", clicks: 320 },
      { day: "Fri", clicks: 290 },
      { day: "Sat", clicks: 110 },
      { day: "Sun", clicks: 142 }
    ]
  },
  {
    id: "q3-report",
    originalUrl: "https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit#gid=0",
    shortUrl: "https://snapurl.co/q3-report",
    shortCode: "q3-report",
    clicks: 45,
    clicksGrowth: "+5% this week",
    createdAt: "2023-11-02",
    lastAccessed: "1 hour ago",
    sources: [
      { name: "Email", percentage: 50, clicks: 22 },
      { name: "Slack", percentage: 35, clicks: 16 },
      { name: "Direct", percentage: 15, clicks: 7 }
    ],
    clickHistory: [
      { day: "Mon", clicks: 5 },
      { day: "Tue", clicks: 12 },
      { day: "Wed", clicks: 8 },
      { day: "Thu", clicks: 10 },
      { day: "Fri", clicks: 6 },
      { day: "Sat", clicks: 2 },
      { day: "Sun", clicks: 2 }
    ]
  },
  {
    id: "dev-portal",
    originalUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise",
    shortUrl: "https://snapurl.co/dev-portal",
    shortCode: "dev-portal",
    clicks: 890,
    clicksGrowth: "+18% this week",
    createdAt: "2023-11-15",
    lastAccessed: "15 mins ago",
    sources: [
      { name: "GitHub", percentage: 60, clicks: 534 },
      { name: "Direct", percentage: 25, clicks: 222 },
      { name: "Stack Overflow", percentage: 15, clicks: 134 }
    ],
    clickHistory: [
      { day: "Mon", clicks: 90 },
      { day: "Tue", clicks: 140 },
      { day: "Wed", clicks: 160 },
      { day: "Thu", clicks: 210 },
      { day: "Fri", clicks: 170 },
      { day: "Sat", clicks: 60 },
      { day: "Sun", clicks: 60 }
    ]
  },
  {
    id: "c8X2p",
    originalUrl: "https://www.example.com/verylongurl/products/digital-analytics-suite-pro-edition",
    shortUrl: "https://snapurl.co/c8X2p",
    shortCode: "c8X2p",
    clicks: 14293,
    clicksGrowth: "+12% this week",
    createdAt: "2023-10-24",
    lastAccessed: "2 mins ago",
    sources: [
      { name: "Twitter", percentage: 42, clicks: 6003 },
      { name: "Newsletter", percentage: 28, clicks: 4002 },
      { name: "Direct", percentage: 15, clicks: 2144 },
      { name: "Organic", percentage: 15, clicks: 2144 }
    ],
    clickHistory: [
      { day: "Mon", clicks: 1400 },
      { day: "Tue", clicks: 2300 },
      { day: "Wed", clicks: 1850 },
      { day: "Thu", clicks: 3100 },
      { day: "Fri", clicks: 2950 },
      { day: "Sat", clicks: 1200 },
      { day: "Sun", clicks: 1493 }
    ]
  }
];

export const MOCK_USER = {
  id: "user-1",
  name: "John Doe",
  email: "user@example.com"
};
