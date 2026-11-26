/* Fultimator — MIT License. See FULTIMATOR-LICENSE.md. Adapted from https://github.com/fultimator/fultimator */
function calcHP(npc) {
  let hp = 2 * npc.lvl + 5 * npc.attributes.might;

  // Skill Extra HP
  if (npc.extra?.hp) {
    hp += parseInt(npc.extra.hp);
  }

  // Rank
  if (npc.rank === "champion1") {
    hp = hp * 1;
  }

  if (npc.rank === "elite" || npc.rank === "champion2") {
    hp = hp * 2;
  }

  if (npc.rank === "champion3") {
    hp = hp * 3;
  }

  if (npc.rank === "champion4") {
    hp = hp * 4;
  }

  if (npc.rank === "champion5") {
    hp = hp * 5;
  }

  if (npc.rank === "champion6") {
    hp = hp * 6;
  }

  if (npc.rank === "companion") {
    const sl = npc.companionlvl || 1;
    const lvl = npc.companionpclvl || 5;
    const extraHP = npc.extra && npc.extra.hp ? parseInt(npc.extra.hp) : 0;
    hp = sl * npc.attributes.might + Math.floor(lvl / 2) + extraHP;
  }

  if (npc.rank === "groupvehicle") {
    hp = hp * 1;
  }

  return hp;
}

function calcMP(npc) {
  let mp = npc.lvl + 5 * npc.attributes.will;
  // Skill Extra MP
  if (npc.extra?.mp) {
    mp += parseInt(npc.extra.mp);
  }
  // Rank
  if (
    npc.rank === "champion1" ||
    npc.rank === "champion2" ||
    npc.rank === "champion3" ||
    npc.rank === "champion4" ||
    npc.rank === "champion5" ||
    npc.rank === "champion6"
  ) {
    mp = mp * 2;
  }

  return mp;
}

function calcInit(npc) {
  let init = (npc.attributes.dexterity + npc.attributes.insight) / 2;

  // Skill Extra Init
  let flatinit = Number(npc.extra?.extrainit);
  if (!isNaN(flatinit)) {
    init += flatinit;
  }

  if (npc.extra?.init) {
    init += 4;
  }

  // Rank
  if (npc.rank === "champion1") {
    init = init + 1;
  }
  if (npc.rank === "elite" || npc.rank === "champion2") {
    init = init + 2;
  }
  if (npc.rank === "champion3") {
    init = init + 3;
  }
  if (npc.rank === "champion4") {
    init = init + 4;
  }
  if (npc.rank === "champion5") {
    init = init + 5;
  }
  if (npc.rank === "champion6") {
    init = init + 6;
  }
  if (npc.rank === "groupvehicle") {
    init = 0;
  }


  // Armor
  if (npc.armor?.init) {
    init += npc.armor?.init;
  }

  return init;
}

function calcDef(npc) {
  let def = 0;

  // Check if DEF is overridden
  if (npc.extra?.defOverride) {
    // When overridden, only use the override value
    return npc.extra?.def || 0;
  }

  // Normal calculation when not overridden
  // Armor
  if (npc.armor?.def) {
    def += npc.armor?.def;
  }

  if (npc.armor?.defbonus) {
    def += npc.armor?.defbonus;
  }

  // Shield
  if (npc.shield?.def) {
    def += npc.shield?.def;
  }

  if (npc.shield?.defbonus) {
    def += npc.shield?.defbonus;
  }

  // Skill Extra def (bonus)
  if (npc.extra?.def) {
    def += npc.extra?.def;
  }

  return def;
}

function calcMDef(npc) {
  let mdef = 0;

  // Check if M.DEF is overridden
  if (npc.extra?.mDefOverride) {
    // When overridden, only use the override value
    return npc.extra?.mDef || 0;
  }

  // Normal calculation when not overridden
  // Armor
  if (npc.armor?.mdefbonus) {
    mdef += npc.armor?.mdefbonus;
  }

  // Shield
  if (npc.shield?.mdefbonus) {
    mdef += npc.shield?.mdefbonus;
  }

  // Skill Extra M def (bonus)
  if (npc.extra?.mDef) {
    mdef += npc.extra?.mDef;
  }

  return mdef;
}

function calcDamage(attack, npc) {
  let number = 5;

  // Level
  number = number + Math.floor(npc.lvl / 20) * 5;

  // Extra Damage
  if (attack.extraDamage) {
    number = number + 5;
  }

  // Equip
  if (attack.weapon) {
    number = number - 5 + attack.weapon.damage;
  }

  // Flat Damage Input
  if (attack.flatdmg) {
    number += Number(attack.flatdmg);
  }

  // Group Vehicle Rules
  if (npc.rank === "groupvehicle") {
    number = number + 5;
  }

  return number;
}

function calcPrecision(attack, npc) {
  // console.debug(attack, npc);
  let number = 0;

  // Level
  number = number + Math.floor(npc.lvl / 10);

  // Extra Precision
  if (npc.extra?.precision) {
    number = number + 3;
  }

  // Equip
  if (attack.weapon) {
    number = number + attack.weapon.prec;
  }

  // Companion
  if (npc.rank === "companion") {
    const sl = npc.companionlvl || 1;
    number = number + sl;
  }
  //Flat Hit Input
  if (attack.flathit) {
    number += Number(attack.flathit);
  }

  return number;
}

function calcMagic(npc) {
  let number = 0;

  // Level
  number = number + Math.floor(npc.lvl / 10);

  // Extra Precision
  if (npc.extra?.magic) {
    number = number + 3;
  }

  // Companion
  if (npc.rank === "companion") {
    const sl = npc.companionlvl || 1;
    number = number + sl;
  }

  return number;
}

function calcAvailableSkills(npc) {
  return (
    calcAvailableSkillsFromSpecies(npc) +
    calcAvailableSkillsFromLevel(npc) +
    calcAvailableSkillsFromVulnerabilities(npc) +
    calcAvailableSkillsFromRank(npc)
  );
}

function calcAvailableSkillsFromSpecies(npc) {
  let number = 4;

  if (
    npc.species === "Construct" ||
    npc.species === "Elemental" ||
    npc.species === "Undead"
  ) {
    number = 2;
  }

  if (
    npc.species === "Demon" ||
    npc.species === "Plant" ||
    npc.species === "Humanoid"
  ) {
    number = 3;
  }

  if (npc.species === "Variant Humanoid") {
    number = 4;
  }

  return number;
}

function calcAvailableSkillsFromLevel(npc) {
  return Math.floor(npc.lvl / 10);
}

function calcAvailableSkillsFromVulnerabilities(npc) {
  let sum = 0;
  Object.entries(npc.affinities).forEach((el) => {
    if (el[1] === "vu") {
      sum++;
    }
  });

  if (npc.affinities.physical === "vu") {
    sum++;
  }

  // Undeads are vulnerable to light
  if (npc.species === "Undead" && npc.affinities.light === "vu") {
    sum = sum - 1;
  }

  // Plants have a free vulnerability
  if (
    npc.species === "Plant" &&
    (npc.affinities.fire ||
      npc.affinities.wind ||
      npc.affinities.ice ||
      npc.affinities.bolt)
  ) {
    sum = sum - 1;
  }
  if (sum < 0) {
    sum = 0;
  }

  return sum;
}

function calcAvailableSkillsFromRank(npc) {
  if (npc.rank === "elite") {
    return 1;
  }

  if (npc.rank === "champion1") {
    return 1;
  }

  if (npc.rank === "champion2") {
    return 2;
  }

  if (npc.rank === "champion3") {
    return 3;
  }

  if (npc.rank === "champion4") {
    return 4;
  }

  if (npc.rank === "champion5") {
    return 5;
  }

  if (npc.rank === "champion6") {
    return 6;
  }

  if (npc.rank === "groupvehicle") {
    return 3;
  }

  return 0;
}

function calcUsedSkills(npc) {
  return (
    calcUsedSkillsFromSpecialAttacks(npc) +
    calcUsedSkillsFromExtraDefs(npc) +
    calcUsedSkillsFromExtraHP(npc) +
    calcUsedSkillsFromExtraMP(npc) +
    calcUsedSkillsFromExtraInit(npc) +
    calcUsedSkillsFromExtraPrecision(npc) +
    calcUsedSkillsFromExtraMagic(npc) +
    calcUsedSkillsFromResistances(npc) +
    calcUsedSkillsFromImmunities(npc) +
    calcUsedSkillsFromAbsorbs(npc) +
    calcUsedSkillsFromSpecial(npc) +
    calcUsedSkillsFromSpells(npc) +
    calcUsedSkillsFromEquip(npc) +
    calcUsedSkillsFromOtherActions(npc) +
    calcUsedSkillsFromStatusImmunity(npc)
  );
}

function calcUsedSkillsFromStatusImmunity(npc) {
  return parseInt(npc.extra?.statusImmunity) || 0;
}

function calcUsedSkillsFromOtherActions(npc) {
  let sum = 0;

  npc.actions?.forEach((actionItem) => {
    const spCost = actionItem.spCost ?? 1;
    sum += parseFloat(spCost);
  });

  return sum;
}

function calcUsedSkillsFromSpecialAttacks(npc) {
  let sum = 0;
  npc.attacks?.forEach((attack) => {
    sum += attack.special.length;
    if (attack.extraDamage) {
      sum++;
    }
  });

  npc.weaponattacks?.forEach((attack) => {
    sum += attack.special.length;
    if (attack.extraDamage) {
      sum++;
    }
  });

  return sum;
}

function calcUsedSkillsFromExtraDefs(npc) {
  let defCost = 0;
  let mDefCost = 0;

  // Only count def bonus if not overridden
  if (npc.extra?.def && !npc.extra?.defOverride) {
    defCost = npc.extra.def;
  }

  // Only count mDef bonus if not overridden
  if (npc.extra?.mDef && !npc.extra?.mDefOverride) {
    mDefCost = npc.extra.mDef;
  }

  if (defCost === 0 && mDefCost === 0) {
    return 0;
  }

  return (defCost + mDefCost) / 3;
}

function calcUsedSkillsFromExtraHP(npc) {
  if (!npc.extra?.hp) {
    return 0;
  }
  return npc.extra.hp / 10;
}

function calcUsedSkillsFromExtraMP(npc) {
  if (!npc.extra?.mp) {
    return 0;
  }
  return npc.extra.mp / 10 / 2;
}

function calcUsedSkillsFromExtraInit(npc) {
  if (!npc.extra?.init) {
    return 0;
  }
  return 1;
}

function calcUsedSkillsFromExtraPrecision(npc) {
  if (!npc.extra?.precision) {
    return 0;
  }
  return 1;
}

function calcUsedSkillsFromExtraMagic(npc) {
  if (!npc.extra?.magic) {
    return 0;
  }
  return 1;
}

function calcUsedSkillsFromResistances(npc) {
  let sum = 0;
  Object.entries(npc.affinities).forEach((el) => {
    if (el[1] === "rs") {
      // Don't count earth for Construct
      if (npc.species === "Construct" && el[0] === "earth") {
        return;
      }

      sum++;
    }
  });

  // Demons have two free resistances
  if (npc.species === "Demon") {
    sum = sum - 2;
  }

  if (sum < 0) {
    sum = 0;
  }
  //return Math.ceil(sum / 2);
  return sum / 2;
}

function calcUsedSkillsFromImmunities(npc) {
  let sum = 0;
  Object.entries(npc.affinities).forEach((el) => {
    if (el[1] === "im") {
      // Don't count poison for Construct, Elemental, Non Mortto
      if (
        (npc.species === "Construct" ||
          npc.species === "Elemental" ||
          npc.species === "Undead") &&
        el[0] === "poison"
      ) {
        return;
      }

      // Don't count dark for Non Mortto
      if (npc.species === "Undead" && el[0] === "dark") {
        return;
      }

      sum++;
    }
  });

  // Elementals have a free immunity
  if (npc.species === "Elemental") {
    sum = sum - 1;
  }

  if (sum < 0) {
    sum = 0;
  }

  return Math.ceil(sum);
}

function calcUsedSkillsFromAbsorbs(npc) {
  let sum = 0;
  Object.entries(npc.affinities).forEach((el) => {
    if (el[1] === "ab") {
      sum++;
    }
  });

  if (sum < 0) {
    sum = 0;
  }

  return Math.ceil(sum) * 2;
}

function calcUsedSkillsFromSpecial(npc) {
  let sum = 0;

  npc.special?.forEach((specialItem) => {
    const spCost = specialItem.spCost ?? 1;
    sum += parseFloat(spCost);
  });

  return sum;
}

function calcUsedSkillsFromSpells(npc) {
  return npc.spells?.length / 2 || 0;
}

function calcUsedSkillsFromEquip(npc) {
  let equip = false;

  if (npc.weaponattacks?.length > 0) {
    equip = true;
  }

  if (npc.armor && npc.armor.cost !== 0) {
    equip = true;
  }

  if (npc.shield && npc.shield.cost !== 0) {
    equip = true;
  }

  if (npc.species === "Humanoid" || npc.species === "Variant Humanoid") {
    equip = false;
  }

  return equip ? 1 : 0;
}

function diceList(list, modifier) {
  const dice = [...list];
  
  if (modifier > 0) {
    dice.push(modifier);
    return dice.join("+")
  }
  
  if (modifier < 0) {
    return dice.join("+") + modifier;
  }
  
  return dice.join("+")
}

function random(size) {
  const randomValues = window.crypto.getRandomValues(new Uint32Array(1));
  
  const sizeN = parseInt (size.slice(1));
  
  return (randomValues[0] % sizeN) + 1;
}

function prepareDice(d4, d6, d8, d10, d12, d20, bonus, malus) {
  const dice = [];
  for (let i = 0; i < d4; i++) {
    dice.push("d4");
  }
  for (let i = 0; i < d6; i++) {
    dice.push("d6");
  }
  for (let i = 0; i < d8; i++) {
    dice.push("d8");
  }
  for (let i = 0; i < d10; i++) {
    dice.push("d10");
  }
  for (let i = 0; i < d12; i++) {
    dice.push("d12");
  }
  for (let i = 0; i < d20; i++) {
    dice.push("d20");
  }
  const modifier = bonus - malus;
  return {dice, modifier};
}
const weapons = [
    {
      category: "Brawling",
      name: "Unarmed Strike",
      cost: 0,
      att1: "dexterity",
      att2: "might",
      prec: 0,
      damage: 0,
      type: "physical",
      hands: 1,
      melee: true,
      martial: false
    },
    {
      category: "Arcane",
      name: "Staff",
      cost: 100,
      att1: "will",
      att2: "will",
      prec: 0,
      damage: 6,
      type: "physical",
      hands: 2,
      melee: true,
      martial: false
    },
    {
      category: "Arcane",
      name: "Tome",
      cost: 100,
      att1: "insight",
      att2: "insight",
      prec: 0,
      damage: 6,
      type: "physical",
      hands: 2,
      melee: true,
      martial: false
    },
    {
      category: "Bow",
      name: "Crossbow",
      cost: 150,
      att1: "dexterity",
      att2: "insight",
      prec: 0,
      damage: 8,
      type: "physical",
      hands: 2,
      ranged: true,
      martial: false
    },
    {
      category: "Bow",
      name: "Shortbow",
      cost: 200,
      att1: "dexterity",
      att2: "dexterity",
      prec: 0,
      damage: 8,
      type: "physical",
      hands: 2,
      ranged: true,
      martial: false
    },
    {
      category: "Flail",
      name: "Chain Whip",
      cost: 150,
      att1: "dexterity",
      att2: "dexterity",
      prec: 0,
      damage: 8,
      type: "physical",
      hands: 2,
      melee: true,
      martial: false
    },
    {
      category: "Firearm",
      name: "Pistol",
      cost: 250,
      att1: "dexterity",
      att2: "insight",
      prec: 0,
      damage: 8,
      type: "physical",
      hands: 1,
      ranged: true,
      martial: true
    },
    {
      category: "spear_category",
      name: "Light Spear",
      cost: 200,
      att1: "dexterity",
      att2: "might",
      prec: 0,
      damage: 8,
      type: "physical",
      hands: 1,
      melee: true,
      martial: true
    },
    {
      category: "spear_category",
      name: "Heavy Spear",
      cost: 200,
      att1: "dexterity",
      att2: "might",
      prec: 0,
      damage: 12,
      type: "physical",
      hands: 2,
      melee: true,
      martial: true
    },
    {
      category: "Thrown",
      name: "Shuriken",
      cost: 150,
      att1: "dexterity",
      att2: "insight",
      prec: 0,
      damage: 4,
      type: "physical",
      hands: 1,
      ranged: true,
      martial: false
    },
    {
      category: "Heavy",
      name: "Iron Hammer",
      cost: 200,
      att1: "might",
      att2: "might",
      prec: 0,
      damage: 6,
      type: "physical",
      hands: 1,
      melee: true,
      martial: false
    },
    {
      category: "Heavy",
      name: "Broadaxe",
      cost: 250,
      att1: "might",
      att2: "might",
      prec: 0,
      damage: 10,
      type: "physical",
      hands: 1,
      melee: true,
      martial: true
    },
    {
      category: "Heavy",
      name: "Waraxe",
      cost: 250,
      att1: "might",
      att2: "might",
      prec: 0,
      damage: 14,
      type: "physical",
      hands: 2,
      melee: true,
      martial: true
    },
    {
      category: "Dagger",
      name: "Steel Dagger",
      cost: 150,
      att1: "dexterity",
      att2: "insight",
      prec: 1,
      damage: 4,
      type: "physical",
      hands: 1,
      melee: true,
      martial: false
    },
    {
      category: "Brawling",
      name: "Iron Knuckle",
      cost: 150,
      att1: "dexterity",
      att2: "might",
      prec: 0,
      damage: 6,
      type: "physical",
      hands: 1,
      melee: true,
      martial: false
    },
    {
      category: "Sword",
      name: "Katana",
      cost: 200,
      att1: "dexterity",
      att2: "insight",
      prec: 1,
      damage: 10,
      type: "physical",
      hands: 2,
      melee: true,
      martial: true
    },
    {
      category: "Sword",
      name: "Bronze Sword",
      cost: 200,
      att1: "dexterity",
      att2: "might",
      prec: 1,
      damage: 6,
      type: "physical",
      hands: 1,
      melee: true,
      martial: true
    },
    {
      category: "Sword",
      name: "Greatsword",
      cost: 200,
      att1: "dexterity",
      att2: "might",
      prec: 1,
      damage: 10,
      type: "physical",
      hands: 2,
      melee: true,
      martial: true
    },
    {
      category: "Sword",
      name: "Rapier",
      cost: 200,
      att1: "dexterity",
      att2: "insight",
      prec: 1,
      damage: 6,
      type: "physical",
      hands: 1,
      melee: true,
      martial: true
    },
  ];
  
  
  
const armor = [
  {
    category: "Armor",
    name: "Silk Shirt",
    cost: 100,
    def: 0,
    mdef: 2,
    armor: true,
    martial: false,
    init: -1
  },
  {
    category: "Armor",
    name: "Travel Garb",
    cost: 100,
    def: 1,
    mdef: 1,
    armor: true,
    martial: false,
    init: -1
  },
  {
    category: "Armor",
    name: "Combat Tunic",
    cost: 150,
    def: 1,
    mdef: 1,
    armor: true,
    martial: false,
    init: 0
  },
  {
    category: "Armor",
    name: "Combat Tunic (Rework)",
    cost: 150,
    def: 2,
    mdef: 0,
    armor: true,
    martial: false,
    init: 0
  },
  {
    category: "Armor",
    name: "Sage Robe",
    cost: 200,
    def: 1,
    mdef: 2,
    armor: true,
    martial: false,
    init: -2
  },
  {
    category: "Armor",
    name: "Brigandine",
    cost: 150,
    def: 10,
    mdef: 0,
    armor: true,
    martial: true,
    init: -2
  },
  {
    category: "Armor",
    name: "Bronze Plate",
    cost: 200,
    def: 11,
    mdef: 0,
    armor: true,
    martial: true,
    init: -3
  },
  {
    category: "Armor",
    name: "Runic Plate",
    cost: 250,
    def: 11,
    mdef: 1,
    armor: true,
    martial: true,
    init: -3
  },
  {
    category: "Armor",
    name: "Steel Plate",
    cost: 300,
    def: 12,
    mdef: 0,
    armor: true,
    martial: true,
    init: -4
  },
];



const shields = [
  {
    category: "Shield",
    name: "Bronze Shield",
    cost: 100,
    def: 2,
    mdef: 0,
    martial: false,
    init: 0
  },
  {
    category: "Shield",
    name: "Runic Shield",
    cost: 150,
    def: 2,
    mdef: 2,
    martial: true,
    init: 0
  }
];



const officialResources = {
  en: {
    language: "English",
    flag: "🇺🇸",
    resources: [
      {
        name: "Core Rulebook (PDF)",
        url: "https://www.drivethrurpg.com/en/publisher/17072/need-games/category/43538/fabula-ultima-ttjrpg",
        type: "pdf",
        description:
          "The complete digital rulebook with all core rules and mechanics.",
      },
      {
        name: "Core Rulebook (Physical - US)",
        url: "https://studio2publishing.com/collections/fabula-ultima",
        type: "physical",
        description:
          "Physical copy available through Studio2Publishing (US distributor).",
      },
      {
        name: "Core Rulebook (Physical - UK)",
        url: "https://modiphius.net/collections/fabula-ultima",
        type: "physical",
        description:
          "Physical copy available through Modiphius (UK distributor).",
      },
      {
        name: "Press Start Tutorial (Free PDF)",
        url: "https://www.drivethrurpg.com/en/product/411240/fabula-ultima-ttjrpg-press-start",
        type: "free",
        description:
          "Free introductory scenario for 4-5 players to learn the system.",
      },
      {
        name: "Official Website",
        url: "https://www.needgames.it/fabula-ultima-en",
        type: "website",
        description: "Official English website with news and updates.",
      },
    ],
  },
  it: {
    language: "Italiano",
    flag: "🇮🇹",
    resources: [
      {
        name: "Manuale Base (PDF & Fisico)",
        url: "https://www.needgames.it/categoria-prodotto/fabula-ultima/",
        type: "both",
        description:
          "Manuale completo disponibile in formato digitale e fisico.",
      },
      {
        name: "Premi Start Tutorial (PDF Gratuito)",
        url: "https://www.needgames.it/prodotto/premi-start-fabula-ultima-quickstart-pdf/",
        type: "free",
        description: "Scenario introduttivo gratuito per 4-5 giocatori.",
      },
      {
        name: "Sito Ufficiale",
        url: "https://www.needgames.it/giochi/fabula-ultima/",
        type: "website",
        description: "Sito ufficiale italiano con notizie e aggiornamenti.",
      },
    ],
  },
  fr: {
    language: "Français",
    flag: "🇫🇷",
    resources: [
      {
        name: "Livre de Règles (PDF)",
        url: "https://www.drivethrurpg.com/en/publisher/26836/don-t-panic-games/category/48615/fabula-ultima",
        type: "pdf",
        description: "Livre de règles complet en format numérique.",
      },
      {
        name: "Livre de Règles (Physique)",
        url: "https://www.dontpanicgames.com/fr/nos-jeux/?_sfm_licence=fabulaultima",
        type: "physical",
        description: "Copie physique disponible via Don't Panic Games.",
      },
      {
        name: "Appuyez sur Start Tutorial (PDF Gratuit)",
        url: "https://www.drivethrurpg.com/en/product/473233/fabula-ultima-appuyez-sur-start",
        type: "free",
        description:
          "Scénario d'introduction gratuit pour apprendre le système.",
      },
    ],
  },
  de: {
    language: "Deutsch",
    flag: "🇩🇪",
    resources: [
      {
        name: "Grundregelwerk (PDF)",
        url: "https://www.drivethrurpg.com/en/publisher/3444/ulisses-spiele/category/50444/fabula-ultima",
        type: "pdf",
        description: "Vollständiges digitales Regelwerk.",
      },
      {
        name: "Grundregelwerk (Physisch)",
        url: "https://www.f-shop.de/fabula-ultima/",
        type: "physical",
        description: "Physische Kopie über F-Shop erhältlich.",
      },
    ],
  },
  pl: {
    language: "Polski",
    flag: "🇵🇱",
    resources: [
      {
        name: "Podstawowa Książka Zasad (PDF)",
        url: "https://www.drivethrurpg.com/en/publisher/14087/black-monk-games/category/47458/fabula-ultima",
        type: "pdf",
        description: "Kompletna cyfrowa książka zasad.",
      },
      {
        name: "Podstawowa Książka Zasad (Fizyczna)",
        url: "https://blackmonk.pl/92-fabula-ultima",
        type: "physical",
        description: "Fizyczna kopia dostępna przez Black Monk Games.",
      },
      {
        name: "Starter Tutorial (PDF)",
        url: "https://blackmonk.pl/black-monk-games/1907-pdf-fabula-ultima-starter.html",
        type: "free",
        description: "Wprowadzający scenariusz do nauki systemu.",
      },
    ],
  },
  "pt-BR": {
    language: "Português (Brasil)",
    flag: "🇧🇷",
    resources: [
      {
        name: "Livro Básico (Em Breve)",
        url: "https://site.jamboeditora.com.br/fabula-ultima/",
        type: "coming_soon",
        description:
          "Em desenvolvimento pela Jambo Editora. Cadastre-se para receber atualizações.",
      },
    ],
  },
};

// Homebrew content that respects the third-party license
const homebrewContent = [
  {
    name: "Community Character Sheets",
    author: "FU Community",
    url: "https://github.com/fultimator/fultimator",
    type: "tools",
    description:
      "Enhanced character sheets and digital tools for managing your Fabula Ultima campaigns.",
    license: "Third Party License 1.0",
  },
  {
    name: "Extended Adversary Collection",
    author: "Community Contributors",
    url: "#",
    type: "content",
    description:
      "Community-created adversaries following official design guidelines.",
    license: "Third Party License 1.0",
  },
  {
    name: "Custom Spell & Ritual Compendium",
    author: "Various Authors",
    url: "#",
    type: "content",
    description:
      "Player-created spells and rituals balanced for official play.",
    license: "Third Party License 1.0",
  },
  {
    name: "Alternative Class Options",
    author: "Community Designers",
    url: "#",
    type: "content",
    description: "Balanced class variants and new advancement options.",
    license: "Third Party License 1.0",
  },
];

const powerPMs = {
  minor: 20,
  medium: 30,
  major: 40,
  extreme: 50,
};

const powerLDs = {
  minor: 7,
  medium: 10,
  major: 13,
  extreme: 16,
};

const powerClocks = {
  minor: 4,
  medium: 6,
  major: 6,
  extreme: 8,
};

const powerCosts = {
  minor: 100,
  medium: 200,
  major: 400,
  extreme: 800,
};

const areaPMs = {
  individual: 1,
  small: 2,
  large: 3,
  huge: 4,
};

const areaCosts = {
  individual: 1,
  small: 2,
  large: 3,
  huge: 4,
};

const usesCosts = {
  consumable: 1,
  permanent: 5,
};


const randomQualities=[{"Conditions":"When you reach Crisis","Effects":"gain +1 bonus to your magic accuracy. This effect last till the end of your next turn."},{"Conditions":"When your action targets a/an {species} enemy","Effects":"gain +1 bonus accuracy. This effect last till the end of your next turn."},{"Conditions":"When you hit a(n) {species} enemy","Effects":"gain +2 bonus to opposed checks. This effect last till the end of your next turn."},{"Conditions":"When you get hit by a(n) {species} enemy","Effects":"gain +1 bonus defense. This effect last till the start of your next turn."},{"Conditions":"When you get hit by a spell","Effects":"gain +1 bonus magic defense. This effect last till the start of your next turn."},{"Conditions":"When you get hit by a range attack","Effects":"gain +1 bonus defense and magic defense. This effect last till the start of your next turn."},{"Conditions":"When you get hit by a melee attack","Effects":"gain multi(2) or increase multi by one for the next melee attack you do. This effect last till the start of your next turn."},{"Conditions":"When you hit an enemy with a melee attack","Effects":"gain multi(2) or increase multi by one for the next ranged attack you do. This effect last till the start of your next turn."},{"Conditions":"When you hit an enemy with a ranged attack","Effects":"gain resistance to {type}. This effect last till the start of your next turn."},{"Conditions":"When you hit an enemy with an offensive spell","Effects":"your damage type for all melee attacks changes to {type}. This effect last till the end of your next turn."},{"Conditions":"When you recover HP","Effects":"your damage type for all ranged attacks changes to {type}. This effect last till the end of your next turn."},{"Conditions":"When you recover MP","Effects":"you ignore enemy resistances. This effect last till the end of your next turn."},{"Conditions":"When you do an attack action","Effects":"the enemy that hits you suffers {status}. This effect last till the start of your next turn."},{"Conditions":"When you perform the Guard action","Effects":"the enemy that hits you suffers 5 {type} damage (or 10 at level 30). This effect last till the start of your next turn."},{"Conditions":"When you perform the Hinder action","Effects":"the enemy targets you hit suffers {status}. This effect last till the end of your next turn."},{"Conditions":"When you do an inventory action","Effects":"the enemy targets you hit suffers 5 {type} damage (or 10 at level 30). This effect last till the end turn of your turn."},{"Conditions":"When you do an objective action","Effects":"you recover 5 hitpoints, or 10 at level 20, or 15 at level 40."},{"Conditions":"When you do a spell action that target yourself","Effects":"you recover 5 mindpoints, or 10 at level 30."},{"Conditions":"When you do an spell action that targets your allies","Effects":"you recover from one status effect."},{"Conditions":"When you have this equipped on the end of your turn","Effects":"you are immune to {status}. This effect last till the start of your next turn."},{"Conditions":"When you have this equipped on the start of your turn","Effects":"you increase your {attribute} by one die size higher. This effect last till the end of your next turn."},{"Conditions":"When you do a study action","Effects":"you target's magic defense instead of defense. This effect last till the end of your next turn."},{"Conditions":"When you spend IP","Effects":"you can increase/decrease a clock's progress by one (explain how it happens!)."},{"Conditions":"When you spend MP","Effects":"you may do a free attack action, treat your High Roll (HR) as 0 when calculating damage for this attack."},{"Conditions":"When you recover HP of another creature","Effects":"you may do a free inventory action."},{"Conditions":"When you get hit by a melee attack and the accuracy is an even number","Effects":"you may do a free hinder action."},{"Conditions":"When you get hit by a ranged attack and the accuracy is an even number","Effects":"your next spell/skill action that costs MP cost half MP."},{"Conditions":"When you get hit by a spell attack and the magic check is an even number","Effects":"your next action that uses IP cost 1 IP less."},{"Conditions":"When an attack misses you","Effects":"you cannot be targeted by melee attacks unless you are the only target available. This effect last till the start of your next turn."},{"Conditions":"When a spell misses you","Effects":"you cannot be targeted by ranged attacks unless you are the only target available. This effect last till the start of your next turn."},{"Conditions":"At the start of a conflict scene","Effects":"you cannot be targeted by enemy spells unless you are the only target available. This effect last till the start of your next turn."},{"Conditions":"When you are the first character to take the turn this round","Effects":""},{"Conditions":"When you are the last character to take the turn this round","Effects":""},{"Conditions":"When you miss your melee attack against all targets","Effects":""},{"Conditions":"When you miss your ranged attack against all targets","Effects":""},{"Conditions":"When you miss your offensive spell against all targets","Effects":""},{"Conditions":"When you spend a fabula point to alter the story","Effects":""},{"Conditions":"When you spend a fabula point to invoke a trait","Effects":""},{"Conditions":"When you spend a fabula point to invoke a bond","Effects":""},{"Conditions":"When you roll a critical success","Effects":""},{"Conditions":"When you roll a fumble","Effects":""},{"Conditions":"When you get afflicted with {status}","Effects":""},{"Conditions":"When you inflict {status}","Effects":""},{"Conditions":"When you increase/decrease a clock","Effects":""}];