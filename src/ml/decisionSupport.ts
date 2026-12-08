import {
  DecisionSupportAdvice,
  PredictionResult,
  SuggestedGiftIdea,
  TargetMode,
} from '../types/giftangle';

function extractAgeYears(lower: string): { years: number | null; isInfantMonths: boolean } {
  const monthMatch = lower.match(/\b(\d{1,2})\s*(?:month|months|mo)\s*(?:old)?\b/);
  if (monthMatch) {
    const months = Number.parseInt(monthMatch[1], 10);
    if (months >= 0 && months <= 24) {
      return { years: months >= 12 ? Math.floor(months / 12) : 0, isInfantMonths: months < 12 };
    }
  }

  const explicitAgeUnit = lower.match(
    /\b(\d{1,2})\s*(?:year|years|yr|yrs|yo|y\/o)(?:\s*old)?\b/,
  );
  if (explicitAgeUnit) {
    const yrs = Number.parseInt(explicitAgeUnit[1], 10);
    if (yrs >= 0 && yrs <= 99) return { years: yrs, isInfantMonths: false };
  }

  const agePrefix = lower.match(/\b(?:age|aged)\s*[:=]?\s*(\d{1,2})\b/);
  if (agePrefix) {
    const yrs = Number.parseInt(agePrefix[1], 10);
    if (yrs >= 0 && yrs <= 99) return { years: yrs, isInfantMonths: false };
  }

  return { years: null, isInfantMonths: false };
}

function extractPriceUsd(lower: string): number | null {
  const dollarOrPrefix = lower.match(
    /(?:\$|price\s*[:=]?\s*|budget\s*(?:of|is|under|around|:)?\s*\$?)(\d+(?:\.\d{1,2})?)/,
  );
  if (dollarOrPrefix) {
    return Number.parseFloat(dollarOrPrefix[1]);
  }
  const suffixDollar = lower.match(/\b(\d+(?:\.\d{1,2})?)\s*(?:dollars|bucks|usd)\b/);
  if (suffixDollar) {
    return Number.parseFloat(suffixDollar[1]);
  }
  return null;
}

function buildRuleBasedGiftSuggestions(
  lower: string,
  ageYears: number | null,
  isInfantMonths: boolean,
  priceNum: number | null,
): DecisionSupportAdvice['suggestedGiftIdeas'] {
  const mentionsInfant = isInfantMonths || /\b(baby|newborn|infant)\b/.test(lower);
  const mentionsToddler =
    !mentionsInfant &&
    ((ageYears !== null && ageYears >= 1 && ageYears <= 3) || /\b(toddler)\b/.test(lower));
  const mentionsPreschool =
    (ageYears !== null && ageYears >= 4 && ageYears <= 6) || /\b(preschool|kindergarten)\b/.test(lower);
  const mentionsOlderKid = ageYears !== null && ageYears >= 7 && ageYears <= 11;
  const mentionsTeen =
    (ageYears !== null && ageYears >= 12 && ageYears <= 17) || /\b(teen|teenager|tween)\b/.test(lower);
  const mentionsAdult =
    (ageYears !== null && ageYears >= 18) || /\b(adult|mom|dad|parent|friend|colleague)\b/.test(lower);

  const mentionsArts = /\b(art|arts|craft|crafts|paint|draw|sketch|clay|origami|color)\b/.test(lower);
  const mentionsBooks = /\b(book|books|read|reading|story|storybook|novel|encyclopedia)\b/.test(lower);
  const mentionsApparel = /\b(clothes|sweater|jacket|parka|pajama|slippers|hoodie|warm|cozy|winter)\b/.test(lower);
  const mentionsSports = /\b(sport|sports|soccer|skate|skates|bike|outdoor|active)\b/.test(lower);
  const mentionsTech = /\b(tech|electronic|electronics|headphones|camera|lamp|projector|music)\b/.test(lower);

  let budgetTierNote =
    'No explicit budget detected — suggestions span practical everyday price tiers ($15–$60).';
  if (priceNum !== null) {
    if (priceNum < 25) {
      budgetTierNote = `Budget cue (~$${priceNum.toFixed(0)}): Prioritizing compact, high-value gifts and stocking-friendly picks under $25.`;
    } else if (priceNum <= 60) {
      budgetTierNote = `Midrange budget cue (~$${priceNum.toFixed(0)}): Balanced mix of durable keepsakes, starter kits, and winter essentials.`;
    } else {
      budgetTierNote = `Premium budget cue (~$${priceNum.toFixed(0)}): Room for multi-piece sets, quality outerwear, or durable gear—check holiday return windows.`;
    }
  }

  let audienceLabel = 'General Holiday Recipient (No Specific Age Detected)';
  const ideas: SuggestedGiftIdea[] = [];

  if (mentionsInfant) {
    audienceLabel = 'Infants & Babies (0–12 Months)';
    ideas.push(
      {
        title: 'High-Contrast Soft Cloth Crinkle Book',
        categoryHint: 'Books / Sensory',
        rationale: 'Gentle visual and tactile stimulation suited for early holiday storytime.',
        safetyOrBudgetNote: 'Safety: Confirm 0m+ label, stitched seams, and machine-washable fabric (~$12–$20).',
      },
      {
        title: 'Food-Grade Silicone Stacking Rings & Teether Set',
        categoryHint: 'Toys',
        rationale: 'Supports hand-eye coordination with oversized, chew-safe shapes.',
        safetyOrBudgetNote: 'Safety: Choose BPA-free, single-piece rings with zero small detachable parts (~$15–$24).',
      },
      {
        title: 'Fleece Footed Winter Sleep Sack & Booties',
        categoryHint: 'Clothes / Utility',
        rationale: 'Keeps babies warm on winter nights without loose blankets in the crib.',
        safetyOrBudgetNote: 'Fit & Budget: Size up one bracket for winter layering (~$22–$38).',
      },
    );
  } else if (mentionsToddler) {
    audienceLabel = `Toddlers (${ageYears !== null ? `Age ${ageYears}` : 'Ages 1–3'})`;
    ideas.push(
      {
        title: 'Chunky Wooden Train Set or Oversized Building Blocks',
        categoryHint: 'Toys / Keepsake',
        rationale: 'Encourages imaginative play and motor skills with pieces too large to swallow.',
        safetyOrBudgetNote: 'Safety: Avoid standard small bricks/marbles; verify 18m+ or 2+ choking-safe sizing (~$25–$45).',
      },
      {
        title: 'Thick Cardboard Lift-the-Flap Holiday Board Books',
        categoryHint: 'Books',
        rationale: 'Durable pages stand up to toddler hands during cozy Christmas reading.',
        safetyOrBudgetNote: 'Budget: Great value under $18 and easy to wrap or bundle.',
      },
      {
        title: 'Soft Plush Reindeer & Cozy Winter Slippers Bundle',
        categoryHint: 'Toys + Clothes',
        rationale: 'Pairs a comforting holiday keepsake with practical cold-weather warmth.',
        safetyOrBudgetNote: 'Safety: Look for embroidered eyes (no plastic button eyes) and non-slip soles (~$20–$35).',
      },
    );
  } else if (mentionsPreschool) {
    audienceLabel = `Early Childhood (${ageYears !== null ? `Age ${ageYears}` : 'Ages 4–6'})`;
    ideas.push(
      {
        title: 'Magnetic Building Tiles Starter Pack',
        categoryHint: 'Toys / STEM',
        rationale: 'Open-ended creative construction that grows with the child across multiple years.',
        safetyOrBudgetNote: 'Safety: Choose riveted/ultrasonically sealed tiles so magnets cannot loosen (~$28–$50).',
      },
      {
        title: 'Washable Watercolor Paint & Thick Sketchpad Kit',
        categoryHint: 'Arts & Crafts',
        rationale: 'Channel holiday break energy into screen-free painting with easy cleanup.',
        safetyOrBudgetNote: 'Safety & Budget: Confirm non-toxic washable certification (~$18–$30).',
      },
      {
        title: 'Illustrated Hardcover Winter Adventure Storybook',
        categoryHint: 'Books',
        rationale: 'Creates a lasting Christmas Eve read-aloud keepsake.',
        safetyOrBudgetNote: 'Budget: Affordable under $22; add a handwritten holiday inscription inside.',
      },
    );
  } else if (mentionsOlderKid) {
    audienceLabel = `School-Age Kids (Age ${ageYears})`;
    ideas.push(
      {
        title: 'Themed Brick Engineering Set or Family Board Game',
        categoryHint: 'Toys / Keepsake',
        rationale: 'Provides structured problem-solving and shared holiday afternoon fun.',
        safetyOrBudgetNote: 'Budget: Wide options from $24–$55; verify age-complexity match.',
      },
      {
        title: 'Volume-Limited Kids Headphones or Star Projector Lamp',
        categoryHint: 'Electronics / Utility',
        rationale: 'Practical everyday tech for quiet travel, audiobooks, or cozy bedroom lighting.',
        safetyOrBudgetNote: 'Safety: Verify 85dB safe volume cap for headphones and certified power adapters (~$28–$55).',
      },
      {
        title: 'Junior Sports Gear (All-Weather Ball or Ice Skates)',
        categoryHint: 'Sports / Utility',
        rationale: 'Encourages active outdoor play during winter and spring seasons.',
        safetyOrBudgetNote: 'Safety & Fit: Pair skates with a properly fitted helmet and confirm shoe size (~$25–$75).',
      },
    );
  } else if (mentionsTeen) {
    audienceLabel = `Tweens & Teens (${ageYears !== null ? `Age ${ageYears}` : 'Ages 12–17'})`;
    ideas.push(
      {
        title: 'Wireless Noise-Safe Headphones or Instant Pocket Camera',
        categoryHint: 'Electronics',
        rationale: 'High-utility everyday items aligned with music, study, and capturing memories.',
        safetyOrBudgetNote: 'Budget: Check device compatibility (USB-C / Bluetooth) and gift receipt return policy (~$40–$85).',
      },
      {
        title: 'Studio Sketchbook, Pastel Pencils, or Pottery Starter Kit',
        categoryHint: 'Arts & Crafts',
        rationale: 'Respects growing creative independence without feeling juvenile.',
        safetyOrBudgetNote: 'Budget: Solid mid-tier creative gift around $22–$45.',
      },
      {
        title: 'Heavyweight Fleece Hoodie & Insulated Tumbler',
        categoryHint: 'Clothes / Utility',
        rationale: 'Everyday winter staples teens actually wear and carry to school.',
        safetyOrBudgetNote: 'Fit: Keep sizing relaxed and tuck a gift receipt inside (~$30–$60).',
      },
    );
  } else if (mentionsAdult) {
    audienceLabel = `Adults (${ageYears !== null ? `Age ${ageYears}` : '18+'})`;
    ideas.push(
      {
        title: 'Merino Knit Sweater or Thermal Loungewear Set',
        categoryHint: 'Clothes / Utility',
        rationale: 'Timeless cold-weather comfort with reliable everyday utility.',
        safetyOrBudgetNote: 'Fit & Care: Confirm size/fabric preferences and include an exchange receipt (~$35–$75).',
      },
      {
        title: 'Artisan Craft Kit or Two-Player Strategy Board Game',
        categoryHint: 'Arts & Crafts / Keepsake',
        rationale: 'Encourages relaxed holiday evenings without screen fatigue.',
        safetyOrBudgetNote: 'Budget: Easy to match under $25–$45.',
      },
      {
        title: 'Ambient Reading Lamp or Compact Bluetooth Speaker',
        categoryHint: 'Electronics / Utility',
        rationale: 'Practical home/desk upgrades used year-round.',
        safetyOrBudgetNote: 'Budget: Check plug type/voltage if shipping internationally (~$30–$65).',
      },
    );
  } else {
    ideas.push(
      {
        title: 'Cozy Winter Sweater, Wool Scarf & Cocoa Gift Bundle',
        categoryHint: 'Clothes / Utility',
        rationale: 'Safe, universally festive utility gift when recipient hobbies are still uncertain.',
        safetyOrBudgetNote: 'Fit & Budget: One-size accessories (scarves/throws) avoid sizing guesswork (~$22–$45).',
      },
      {
        title: 'Family Strategy Board Game or Illustrated Hardcover Book',
        categoryHint: 'Toys & Books / Keepsake',
        rationale: 'Brings household members together during Christmas gatherings.',
        safetyOrBudgetNote: 'Safety: Check minimum age rating on box if young children are in the home (~$20–$40).',
      },
      {
        title: 'Starter Creative Kit (Watercolor Set or Desk Lamp)',
        categoryHint: 'Arts & Crafts / Utility',
        rationale: 'Combines practical desk use with relaxing creative downtime.',
        safetyOrBudgetNote: 'Tip: Mention the recipient’s age (e.g., "2 years old") to narrow these suggestions further.',
      },
    );
  }

  // Surface an interest-specific idea if user explicitly asked about a domain not already leading
  if (mentionsArts && !ideas.some((i) => i.categoryHint.includes('Arts'))) {
    ideas[ideas.length - 1] = {
      title: mentionsToddler
        ? 'Chunky Beeswax Crayons & Mess-Free Water Coloring Pad'
        : 'Watercolor Studio Set & Heavyweight Art Pad',
      categoryHint: 'Arts & Crafts (Interest Cue)',
      rationale: 'Matched your creative/craft keyword while adjusting complexity for the recipient.',
      safetyOrBudgetNote: 'Safety: Verify AP non-toxic washable materials (~$16–$35).',
    };
  } else if (mentionsBooks && !ideas.some((i) => i.categoryHint.includes('Book'))) {
    ideas[ideas.length - 1] = {
      title: mentionsToddler
        ? 'Touch-and-Feel Winter Board Book Set'
        : 'Hardcover Illustrated Holiday Story Collection',
      categoryHint: 'Books (Interest Cue)',
      rationale: 'Matched your reading/book cue with an enduring Christmas keepsake.',
      safetyOrBudgetNote: 'Budget: Typically $15–$28 with low return risk.',
    };
  } else if (mentionsSports && !ideas.some((i) => i.categoryHint.includes('Sports'))) {
    ideas[ideas.length - 1] = {
      title: mentionsToddler
        ? 'Soft Indoor Foam Ball & Mini Target Toss'
        : 'All-Weather Sports Ball or Adjustable Skates',
      categoryHint: 'Sports (Interest Cue)',
      rationale: 'Matched your active/sports cue with age-appropriate equipment.',
      safetyOrBudgetNote: 'Safety: Pair wheeled or ice sports gear with protective padding/helmet.',
    };
  } else if (mentionsTech && !ideas.some((i) => i.categoryHint.includes('Electronics'))) {
    ideas[ideas.length - 1] = {
      title: mentionsToddler
        ? 'Screen-Free Musical Storyteller Nightlight'
        : 'Kids-Safe Wireless Headphones or Star Projector',
      categoryHint: 'Electronics (Interest Cue)',
      rationale: 'Matched your tech/audio cue while keeping age appropriateness in mind.',
      safetyOrBudgetNote: 'Safety: Confirm secure battery compartments for younger children.',
    };
  } else if (mentionsApparel && !ideas.some((i) => i.categoryHint.includes('Clothes'))) {
    ideas[ideas.length - 1] = {
      title: 'Thermal Holiday Pajamas & Cozy Fleece Socks Set',
      categoryHint: 'Clothes (Interest Cue)',
      rationale: 'Matched your cozy apparel cue for practical winter comfort.',
      safetyOrBudgetNote: 'Fit: Include a gift receipt for quick post-holiday size swaps (~$24–$45).',
    };
  }

  return {
    audienceLabel,
    ruleLabel: 'Rule-Based Decision Support (Not a Naive Bayes Prediction)',
    budgetTierNote,
    ideas,
  };
}

export function generateHolidayDecisionSupport(
  inputText: string,
  prediction: PredictionResult,
  targetMode: TargetMode,
  isStoreFormat: boolean,
): DecisionSupportAdvice {
  const lower = inputText.toLowerCase();
  const detectedSignals: string[] = [];
  const tailoredTips: string[] = [];

  const { years: ageNum, isInfantMonths } = extractAgeYears(lower);
  const priceNum = extractPriceUsd(lower);

  const mentionsDelayed =
    /\b(delayed|late|pending|backorder|december 23|december 24|dec 23|dec 24|last minute|rush)\b/.test(
      lower,
    );
  const mentionsToddler =
    isInfantMonths ||
    (ageNum !== null && ageNum <= 5) ||
    /\b(toddler|baby|preschool|infant|newborn)\b/.test(lower);
  const mentionsTeen =
    (ageNum !== null && ageNum >= 12 && ageNum <= 18) || /\b(teen|teenager)\b/.test(lower);
  const mentionsSmallParts =
    /\b(lego|brick|bead|marble|puzzle|miniature|craft|model kit|battery)\b/.test(lower);
  const mentionsClothing =
    /\b(sweater|jacket|parka|boots|pajama|slippers|hoodie|coat|gloves|clothes)\b/.test(lower);
  const mentionsElectronics =
    /\b(headphones|camera|tablet|lamp|projector|electronic|console|speaker|charger)\b/.test(lower);

  if (isInfantMonths) {
    detectedSignals.push('Infant age reference (< 1 yr)');
  } else if (ageNum !== null && ageNum >= 0 && ageNum < 100) {
    detectedSignals.push(`Recipient age reference (${ageNum} yrs)`);
  }
  if (priceNum !== null) {
    detectedSignals.push(`Estimated budget mention ($${priceNum.toFixed(0)})`);
  }
  if (mentionsDelayed) {
    detectedSignals.push('Potential late-December / shipping delay cue');
  }
  if (mentionsClothing) {
    detectedSignals.push('Sizing-dependent apparel item');
  }
  if (mentionsElectronics) {
    detectedSignals.push('Electronics / power & compatibility item');
  }
  if (mentionsSmallParts) {
    detectedSignals.push('Small-parts or age-graded item');
  }

  const pred = prediction.predictedClass;

  let summaryHeadline = `Decision guidance for "${pred}"`;
  if (isStoreFormat && targetMode === 'satisfaction') {
    if (pred === 'Not Happy') {
      summaryHeadline = 'Higher Fulfillment or Satisfaction Risk Detected — Review Before Ordering';
      tailoredTips.push(
        'Orders with similar attributes were historically linked to Neutral or Unhappy feedback. Check carrier transit times and local stock availability early.',
      );
      tailoredTips.push(
        'If holiday delivery windows are tight, prepare a printable gift card or local pickup backup so the recipient still receives something on Christmas morning.',
      );
    } else {
      summaryHeadline = 'Favorable Order Pattern — Still Verify Preferences & Cutoff Dates';
      tailoredTips.push(
        'While similar historical orders received Happy feedback, satisfaction in a 100-row store log heavily reflects on-time shipping rather than personal taste alone.',
      );
      tailoredTips.push(
        'Confirm gift receipt inclusion and exchange flexibility in case sizing or color misses the mark.',
      );
    }
  } else {
    if (pred === 'Play & Keepsake') {
      summaryHeadline = 'Play & Keepsake Direction — Focus on Engagement, Safety & Longevity';
      tailoredTips.push(
        'Play & keepsake gifts shine when paired with an experience or shared Christmas Day activity (such as building, crafting, or reading together).',
      );
      tailoredTips.push(
        'Check whether batteries, glue, paints, or accessories are included so the gift works straight out of the wrapping paper.',
      );
    } else {
      summaryHeadline = 'Everyday Utility Direction — Prioritize Fit, Quality & Thoughtful Presentation';
      tailoredTips.push(
        'Practical gifts feel festive when thoughtfully wrapped or paired with a small personal touch (like cocoa, monogramming, or a handwritten holiday note).',
      );
      tailoredTips.push(
        'Double-check exact measurements, compatibility, or size charts—and keep a gift receipt tucked inside.',
      );
    }
  }

  if (mentionsToddler && mentionsSmallParts) {
    tailoredTips.push(
      'Safety alert: small pieces (bricks, beads, or miniature parts) can pose choking hazards for ages 5 and under—verify manufacturer age labels.',
    );
  }
  if (mentionsTeen) {
    tailoredTips.push(
      'For teens, subtle preference alignment (favorite colors, hobbies, or audio/tech compatibility) matters more than novelty packaging.',
    );
  }
  if (mentionsDelayed) {
    tailoredTips.push(
      'Late-season shipping cue noticed: verify express carrier cutoffs or switch to in-store pickup to avoid post-Christmas arrival.',
    );
  }
  if (mentionsClothing) {
    tailoredTips.push(
      'Apparel tip: children grow quickly—confirm current size and choose relaxed winter layering room when unsure.',
    );
  }
  if (priceNum !== null && priceNum > 65) {
    tailoredTips.push(
      'Higher-budget purchase detected: compare return windows (often extended through mid-January) and warranty coverage.',
    );
  }

  const suggestedGiftIdeas = buildRuleBasedGiftSuggestions(
    lower,
    ageNum,
    isInfantMonths,
    priceNum,
  );

  const verificationChecklist = [
    {
      title: 'Personal Preferences',
      detail:
        'Confirm the recipient actually enjoys this theme, color, or activity—historical store trends cannot read individual taste.',
    },
    {
      title: 'Age & Safety Suitability',
      detail:
        'Verify manufacturer age grading, choking-hazard notices, material allergies, and volume limits for kids’ tech.',
    },
    {
      title: 'Budget & Value Fit',
      detail:
        'Check total cost including shipping, batteries, gift wrap, or required add-ons against your holiday gift budget.',
    },
    {
      title: 'Shipping Deadlines & Returns',
      detail:
        'Confirm carrier holiday delivery cutoffs and include a gift receipt for easy January size or item exchanges.',
    },
  ];

  const uncertaintyWarning =
    'Important Notice: Naive Bayes predictions summarize word patterns from a limited historical dataset and do NOT guarantee recipient preference, product quality, or on-time holiday delivery.';

  return {
    summaryHeadline,
    tailoredTips,
    detectedSignals,
    suggestedGiftIdeas,
    verificationChecklist,
    uncertaintyWarning,
  };
}
