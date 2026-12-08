// Generates authentic downloadable / testable sample CSV strings matching the two supported schemas:
// 1) Samuel-Gift-Store-Data 10-column CSV (100 rows with natural class imbalance across categories)
// 2) giftangle_ready_2col.csv 2-column (text, label) CSV

const FIRST_NAMES = [
  'Oliver', 'Emma', 'Liam', 'Sophia', 'Noah', 'Ava', 'Lucas', 'Mia', 'Ethan', 'Amelia',
  'Mason', 'Harper', 'Logan', 'Evelyn', 'James', 'Charlotte', 'Benjamin', 'Isabella', 'Elijah', 'Luna',
];

const COUNTRIES = ['USA', 'UK', 'Canada', 'Australia', 'Germany', 'Ireland'];

const GIFT_POOL: Array<{
  item: string;
  category: 'Toys' | 'Arts & Crafts' | 'Books' | 'Clothes' | 'Electronics' | 'Sports';
  priceRange: [number, number];
  ageRange: [number, number];
}> = [
  // Play & Keepsake (heavier share to reflect real holiday store class imbalance)
  { item: 'Wooden Train Track Set', category: 'Toys', priceRange: [28, 52], ageRange: [3, 7] },
  { item: 'Brick Castle Building Kit', category: 'Toys', priceRange: [35, 78], ageRange: [6, 11] },
  { item: 'Plush Reindeer Teddy Bear', category: 'Toys', priceRange: [18, 32], ageRange: [2, 6] },
  { item: 'Remote Control Snow Rover', category: 'Toys', priceRange: [32, 65], ageRange: [7, 12] },
  { item: 'Family Board Game Night Box', category: 'Toys', priceRange: [24, 42], ageRange: [8, 14] },
  { item: 'Dinosaur Figure Adventure Pack', category: 'Toys', priceRange: [19, 34], ageRange: [4, 8] },
  { item: 'Watercolor Paint Studio Kit', category: 'Arts & Crafts', priceRange: [22, 44], ageRange: [6, 13] },
  { item: 'Origami & Bead Jewellery Box', category: 'Arts & Crafts', priceRange: [16, 29], ageRange: [7, 12] },
  { item: 'Clay Pottery Starter Wheel', category: 'Arts & Crafts', priceRange: [34, 58], ageRange: [8, 14] },
  { item: 'Sketchbook & Pastel Pencils Set', category: 'Arts & Crafts', priceRange: [20, 36], ageRange: [9, 15] },
  { item: 'Illustrated Winter Tales Hardcover', category: 'Books', priceRange: [15, 28], ageRange: [4, 9] },
  { item: 'Space Encyclopedia Picture Book', category: 'Books', priceRange: [21, 35], ageRange: [7, 12] },
  { item: 'Mystery Chapter Book Trilogy', category: 'Books', priceRange: [22, 38], ageRange: [9, 14] },
  { item: 'Junior Cookbook & Apron Guide', category: 'Books', priceRange: [24, 39], ageRange: [8, 13] },
  // Everyday Utility (smaller share)
  { item: 'Fleece Hooded Winter Parka', category: 'Clothes', priceRange: [42, 85], ageRange: [5, 14] },
  { item: 'Knitted Snowflake Wool Sweater', category: 'Clothes', priceRange: [29, 54], ageRange: [4, 13] },
  { item: 'Thermal Pajama & Slippers Bundle', category: 'Clothes', priceRange: [26, 46], ageRange: [3, 11] },
  { item: 'Kids Noise-Safe Headphones', category: 'Electronics', priceRange: [35, 68], ageRange: [7, 15] },
  { item: 'Digital Star Projector Lamp', category: 'Electronics', priceRange: [28, 52], ageRange: [5, 12] },
  { item: 'Instant Print Pocket Camera', category: 'Electronics', priceRange: [55, 89], ageRange: [9, 15] },
  { item: 'Junior All-Weather Soccer Ball', category: 'Sports', priceRange: [19, 36], ageRange: [6, 14] },
  { item: 'Adjustable Ice Skates Pair', category: 'Sports', priceRange: [48, 84], ageRange: [7, 14] },
];

export function generateSampleStoreCsv(): string {
  const header =
    'Child_Name,Age,Gender,Country,Gift_Item,Gift_Category,Gift_Price,Delivery_Date,Delivery_Status,Feedback';
  const rows: string[] = [header];

  // Deterministic 100-row holiday store dataset (64 Play & Keepsake, 36 Everyday Utility; ~68 Happy, ~32 Neutral/Unhappy)
  for (let i = 0; i < 100; i++) {
    const isPlayKeepsake = i % 100 < 64;
    const pool = GIFT_POOL.filter((g) =>
      isPlayKeepsake
        ? g.category === 'Toys' || g.category === 'Arts & Crafts' || g.category === 'Books'
        : g.category === 'Clothes' || g.category === 'Electronics' || g.category === 'Sports',
    );
    const gift = pool[(i * 7 + 3) % pool.length];
    const name = FIRST_NAMES[(i * 3 + 1) % FIRST_NAMES.length];
    const age = gift.ageRange[0] + ((i * 5) % (gift.ageRange[1] - gift.ageRange[0] + 1));
    const gender = i % 2 === 0 ? 'Girl' : 'Boy';
    const country = COUNTRIES[(i * 11) % COUNTRIES.length];
    const price =
      gift.priceRange[0] + ((i * 9) % (gift.priceRange[1] - gift.priceRange[0] + 1));
    const day = 12 + (i % 13);
    const deliveryDate = `2025-12-${String(day).padStart(2, '0')}`;

    // Realistic correlation between delivery status and feedback
    const isDelayed = i % 5 === 0 || day >= 23;
    const deliveryStatus = isDelayed
      ? i % 10 === 0
        ? 'Pending'
        : 'Delayed'
      : 'Delivered';

    let feedback: 'Happy' | 'Neutral' | 'Unhappy';
    if (deliveryStatus === 'Delivered') {
      feedback = i % 9 === 0 ? 'Neutral' : 'Happy';
    } else if (deliveryStatus === 'Delayed') {
      feedback = i % 3 === 0 ? 'Neutral' : 'Unhappy';
    } else {
      feedback = 'Unhappy';
    }

    rows.push(
      `${name},${age},${gender},${country},"${gift.item}",${gift.category},${price}.00,${deliveryDate},${deliveryStatus},${feedback}`,
    );
  }

  return rows.join('\n');
}

export function generateSampleTwoColCsv(): string {
  const header = 'text,label';
  const samples: Array<[string, 'Everyday Utility' | 'Play & Keepsake']> = [
    ['warm knitted winter sweater and wool mittens for chilly mornings', 'Everyday Utility'],
    ['wooden train track set with festive red locomotive for toddler', 'Play & Keepsake'],
    ['kids waterproof snow boots and thermal socks for school', 'Everyday Utility'],
    ['watercolor paint studio kit with brush roll and thick sketchpad', 'Play & Keepsake'],
    ['wireless bluetooth headphones with volume limiter for study', 'Everyday Utility'],
    ['illustrated hardcover storybook of classic winter adventures', 'Play & Keepsake'],
    ['adjustable junior ice skates and helmet gear for rink practice', 'Everyday Utility'],
    ['brick castle building blocks kit for creative afternoon play', 'Play & Keepsake'],
    ['fleece hooded winter jacket with cozy lining for teenager', 'Everyday Utility'],
    ['origami paper folding craft box and wooden bead kit', 'Play & Keepsake'],
    ['digital desk alarm clock and rechargeable reading lamp', 'Everyday Utility'],
    ['family strategy board game for Christmas Eve traditions', 'Play & Keepsake'],
    ['all weather soccer ball with pump and training cones', 'Everyday Utility'],
    ['plush reindeer stuffed animal keepsake for nursery', 'Play & Keepsake'],
    ['cotton flannel holiday pajama set with warm slippers', 'Everyday Utility'],
    ['clay pottery starter wheel and sculpting tools bundle', 'Play & Keepsake'],
    ['stainless insulated school water bottle and lunch tote', 'Everyday Utility'],
    ['space encyclopedia picture book with glow constellations', 'Play & Keepsake'],
    ['junior tennis racket and carry bag for weekend lessons', 'Everyday Utility'],
    ['dollhouse furniture miniature wooden playset', 'Play & Keepsake'],
  ];

  const rows = [header, ...samples.map(([t, l]) => `"${t}","${l}"`)];
  return rows.join('\n');
}
