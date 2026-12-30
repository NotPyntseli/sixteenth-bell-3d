// Creature statistics from the System Reference Document 5.1, CC-BY-4.0, Wizards of the Coast LLC.
(function(r){const SRD={
 "giant-crab": {
  "name": "Giant Crab",
  "size": "Medium",
  "type": "beast",
  "ac": 15,
  "hp": 13,
  "hd": "3d8",
  "speed": {
   "walk": "30 ft.",
   "swim": "30 ft."
  },
  "ab": [
   13,
   15,
   11,
   1,
   9,
   3
  ],
  "prof": [
   "Stealth +4"
  ],
  "senses": "blindsight 30 ft., passive perception 9",
  "res": [],
  "imm": [],
  "cimm": [],
  "lang": "",
  "cr": 0.125,
  "xp": 25,
  "traits": [
   [
    "Amphibious",
    "The crab can breathe air and water."
   ]
  ],
  "acts": [
   [
    "Claw",
    "Melee Weapon Attack: +3 to hit, reach 5 ft., one target. Hit: 4 (1d6 + 1) bludgeoning damage, and the target is grappled (escape DC 11). The crab has two claws, each of which can grapple only one target."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Claw",
    "n": 1,
    "hit": 3,
    "dice": [
     "1d6+1"
    ]
   }
  ]
 },
 "ice-mephit": {
  "name": "Ice Mephit",
  "size": "Small",
  "type": "elemental",
  "ac": 11,
  "hp": 21,
  "hd": "6d6",
  "speed": {
   "walk": "30 ft.",
   "fly": "30 ft."
  },
  "ab": [
   7,
   13,
   10,
   9,
   11,
   12
  ],
  "prof": [
   "Perception +2",
   "Stealth +3"
  ],
  "senses": "darkvision 60 ft., passive perception 12",
  "res": [],
  "imm": [
   "cold",
   "poison"
  ],
  "cimm": [
   "Poisoned"
  ],
  "lang": "Aquan, Auran",
  "cr": 0.5,
  "xp": 100,
  "traits": [
   [
    "Death Burst",
    "When the mephit dies, it explodes in a burst of jagged ice. Each creature within 5 ft. of it must make a DC 10 Dexterity saving throw, taking 4 (1d8) slashing damage on a failed save, or half as much damage on a successful one."
   ],
   [
    "False Appearance",
    "While the mephit remains motionless, it is indistinguishable from an ordinary shard of ice."
   ],
   [
    "Innate Spellcasting",
    "The mephit can innately cast fog cloud, requiring no material components. Its innate spellcasting ability is Charisma."
   ]
  ],
  "acts": [
   [
    "Claws",
    "Melee Weapon Attack: +3 to hit, reach 5 ft., one creature. Hit: 3 (1d4 + 1) slashing damage plus 2 (1d4) cold damage."
   ],
   [
    "Frost Breath",
    "The mephit exhales a 15-foot cone of cold air. Each creature in that area must succeed on a DC 10 Dexterity saving throw, taking 5 (2d4) cold damage on a failed save, or half as much damage on a successful one."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Claws",
    "n": 1,
    "hit": 3,
    "dice": [
     "1d4+1",
     "1d4"
    ]
   }
  ]
 },
 "magma-mephit": {
  "name": "Magma Mephit",
  "size": "Small",
  "type": "elemental",
  "ac": 11,
  "hp": 22,
  "hd": "5d6+5",
  "speed": {
   "walk": "30 ft.",
   "fly": "30 ft."
  },
  "ab": [
   8,
   12,
   12,
   7,
   10,
   10
  ],
  "prof": [
   "Stealth +3"
  ],
  "senses": "darkvision 60 ft., passive perception 10",
  "res": [],
  "imm": [
   "fire",
   "poison"
  ],
  "cimm": [
   "Poisoned"
  ],
  "lang": "Ignan, Terran",
  "cr": 0.5,
  "xp": 100,
  "traits": [
   [
    "Death Burst",
    "When the mephit dies, it explodes in a burst of lava. Each creature within 5 ft. of it must make a DC 11 Dexterity saving throw, taking 7 (2d6) fire damage on a failed save, or half as much damage on a successful one."
   ],
   [
    "False Appearance",
    "While the mephit remains motionless, it is indistinguishable from an ordinary mound of magma."
   ],
   [
    "Innate Spellcasting",
    "The mephit can innately cast heat metal (spell save DC 10), requiring no material components. Its innate spellcasting ability is Charisma."
   ]
  ],
  "acts": [
   [
    "Claws",
    "Melee Weapon Attack: +3 to hit, reach 5 ft., one creature. Hit: 3 (1d4 + 1) slashing damage plus 2 (1d4) fire damage."
   ],
   [
    "Fire Breath",
    "The mephit exhales a 15-foot cone of fire. Each creature in that area must make a DC 11 Dexterity saving throw, taking 7 (2d6) fire damage on a failed save, or half as much damage on a successful one."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Claws",
    "n": 1,
    "hit": 3,
    "dice": [
     "1d4+1",
     "1d4"
    ]
   }
  ]
 },
 "sahuagin": {
  "name": "Sahuagin",
  "size": "Medium",
  "type": "humanoid",
  "ac": 12,
  "hp": 22,
  "hd": "4d8+4",
  "speed": {
   "walk": "30 ft.",
   "swim": "40 ft."
  },
  "ab": [
   13,
   11,
   12,
   12,
   13,
   9
  ],
  "prof": [
   "Perception +5"
  ],
  "senses": "darkvision 120 ft., passive perception 15",
  "res": [],
  "imm": [],
  "cimm": [],
  "lang": "Sahuagin",
  "cr": 0.5,
  "xp": 100,
  "traits": [
   [
    "Blood Frenzy",
    "The sahuagin has advantage on melee attack rolls against any creature that doesn't have all its hit points."
   ],
   [
    "Limited Amphibiousness",
    "The sahuagin can breathe air and water, but it needs to be submerged at least once every 4 hours to avoid suffocating."
   ],
   [
    "Shark Telepathy",
    "The sahuagin can magically command any shark within 120 feet of it, using a limited telepathy."
   ]
  ],
  "acts": [
   [
    "Multiattack",
    "The sahuagin makes two melee attacks: one with its bite and one with its claws or spear."
   ],
   [
    "Bite",
    "Melee Weapon Attack: +3 to hit, reach 5 ft., one target. Hit: 3 (1d4 + 1) piercing damage."
   ],
   [
    "Claws",
    "Melee Weapon Attack: +3 to hit, reach 5 ft., one target. Hit: 3 (1d4 + 1) slashing damage."
   ],
   [
    "Spear",
    "Melee or Ranged Weapon Attack: +3 to hit, reach 5 ft. or range 20/60 ft., one target. Hit: 4 (1d6 + 1) piercing damage, or 5 (1d8 + 1) piercing damage if used with two hands to make a melee attack."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Bite",
    "n": 1,
    "hit": 3,
    "dice": [
     "1d4+1"
    ]
   },
   {
    "name": "Claws",
    "n": 1,
    "hit": 3,
    "dice": [
     "1d4+1"
    ]
   }
  ]
 },
 "phase-spider": {
  "name": "Phase Spider",
  "size": "Large",
  "type": "monstrosity",
  "ac": 13,
  "hp": 32,
  "hd": "5d10+5",
  "speed": {
   "walk": "30 ft.",
   "climb": "30 ft."
  },
  "ab": [
   15,
   15,
   12,
   6,
   10,
   6
  ],
  "prof": [
   "Stealth +6"
  ],
  "senses": "darkvision 60 ft., passive perception 10",
  "res": [],
  "imm": [],
  "cimm": [],
  "lang": "",
  "cr": 3,
  "xp": 700,
  "traits": [
   [
    "Ethereal Jaunt",
    "As a bonus action, the spider can magically shift from the Material Plane to the Ethereal Plane, or vice versa."
   ],
   [
    "Spider Climb",
    "The spider can climb difficult surfaces, including upside down on ceilings, without needing to make an ability check."
   ],
   [
    "Web Walker",
    "The spider ignores movement restrictions caused by webbing."
   ]
  ],
  "acts": [
   [
    "Bite",
    "Melee Weapon Attack: +4 to hit, reach 5 ft., one creature. Hit: 7 (1d10 + 2) piercing damage, and the target must make a DC 11 Constitution saving throw, taking 18 (4d8) poison damage on a failed save, or half as much damage on a successful one. If the poison damage reduces the target to 0 hit points, the target is stable but poisoned for 1 hour, even after regaining hit points, and is paralyzed while poisoned in this way."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Bite",
    "n": 1,
    "hit": 4,
    "dice": [
     "1d10+2"
    ]
   }
  ]
 },
 "gargoyle": {
  "name": "Gargoyle",
  "size": "Medium",
  "type": "elemental",
  "ac": 15,
  "hp": 52,
  "hd": "7d8+21",
  "speed": {
   "walk": "30 ft.",
   "fly": "60 ft."
  },
  "ab": [
   15,
   11,
   16,
   6,
   11,
   7
  ],
  "prof": [],
  "senses": "darkvision 60 ft., passive perception 10",
  "res": [
   "bludgeoning, piercing, and slashing from nonmagical weapons that aren't adamantine"
  ],
  "imm": [
   "poison"
  ],
  "cimm": [
   "Exhaustion",
   "Petrified",
   "Poisoned"
  ],
  "lang": "Terran",
  "cr": 2,
  "xp": 450,
  "traits": [
   [
    "False Appearance",
    "While the gargoyle remains motion less, it is indistinguishable from an inanimate statue."
   ]
  ],
  "acts": [
   [
    "Multiattack",
    "The gargoyle makes two attacks: one with its bite and one with its claws."
   ],
   [
    "Bite",
    "Melee Weapon Attack: +4 to hit, reach 5 ft., one target. Hit: 5 (1d6 + 2) piercing damage."
   ],
   [
    "Claws",
    "Melee Weapon Attack: +4 to hit, reach 5 ft., one target. Hit: 5 (1d6 + 2) slashing damage."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Bite",
    "n": 1,
    "hit": 4,
    "dice": [
     "1d6+2"
    ]
   },
   {
    "name": "Claws",
    "n": 1,
    "hit": 4,
    "dice": [
     "1d6+2"
    ]
   }
  ]
 },
 "mimic": {
  "name": "Mimic",
  "size": "Medium",
  "type": "monstrosity",
  "ac": 12,
  "hp": 58,
  "hd": "9d8+18",
  "speed": {
   "walk": "15 ft."
  },
  "ab": [
   17,
   12,
   15,
   5,
   13,
   8
  ],
  "prof": [
   "Stealth +5"
  ],
  "senses": "darkvision 60 ft., passive perception 11",
  "res": [],
  "imm": [
   "acid"
  ],
  "cimm": [
   "Prone"
  ],
  "lang": "",
  "cr": 2,
  "xp": 450,
  "traits": [
   [
    "Shapechanger",
    "The mimic can use its action to polymorph into an object or back into its true, amorphous form. Its statistics are the same in each form. Any equipment it is wearing or carrying isn 't transformed. It reverts to its true form if it dies."
   ],
   [
    "Adhesive (Object Form Only)",
    "The mimic adheres to anything that touches it. A Huge or smaller creature adhered to the mimic is also grappled by it (escape DC 13). Ability checks made to escape this grapple have disadvantage."
   ],
   [
    "False Appearance (Object Form Only)",
    "While the mimic remains motionless, it is indistinguishable from an ordinary object."
   ],
   [
    "Grappler",
    "The mimic has advantage on attack rolls against any creature grappled by it."
   ]
  ],
  "acts": [
   [
    "Pseudopod",
    "Melee Weapon Attack: +5 to hit, reach 5 ft., one target. Hit: 7 (1d8 + 3) bludgeoning damage. If the mimic is in object form, the target is subjected to its Adhesive trait."
   ],
   [
    "Bite",
    "Melee Weapon Attack: +5 to hit, reach 5 ft., one target. Hit: 7 (1d8 + 3) piercing damage plus 4 (1d8) acid damage."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Pseudopod",
    "n": 1,
    "hit": 5,
    "dice": [
     "1d8+3"
    ]
   }
  ]
 },
 "chuul": {
  "name": "Chuul",
  "size": "Large",
  "type": "aberration",
  "ac": 16,
  "hp": 93,
  "hd": "11d10+33",
  "speed": {
   "walk": "30 ft.",
   "swim": "30 ft."
  },
  "ab": [
   19,
   10,
   16,
   5,
   11,
   5
  ],
  "prof": [
   "Perception +4"
  ],
  "senses": "darkvision 60 ft., passive perception 14",
  "res": [],
  "imm": [
   "poison"
  ],
  "cimm": [
   "Poisoned"
  ],
  "lang": "understands Deep Speech but can't speak",
  "cr": 4,
  "xp": 1100,
  "traits": [
   [
    "Amphibious",
    "The chuul can breathe air and water."
   ],
   [
    "Sense Magic",
    "The chuul senses magic within 120 feet of it at will. This trait otherwise works like the detect magic spell but isn't itself magical."
   ]
  ],
  "acts": [
   [
    "Multiattack",
    "The chuul makes two pincer attacks. If the chuul is grappling a creature, the chuul can also use its tentacles once."
   ],
   [
    "Pincer",
    "Melee Weapon Attack: +6 to hit, reach 10 ft., one target. Hit: 11 (2d6 + 4) bludgeoning damage. The target is grappled (escape DC 14) if it is a Large or smaller creature and the chuul doesn't have two other creatures grappled."
   ],
   [
    "Tentacles",
    "One creature grappled by the chuul must succeed on a DC 13 Constitution saving throw or be poisoned for 1 minute. Until this poison ends, the target is paralyzed. The target can repeat the saving throw at the end of each of its turns, ending the effect on itself on a success."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Pincer",
    "n": 2,
    "hit": 6,
    "dice": [
     "2d6+4"
    ]
   }
  ]
 },
 "giant-scorpion": {
  "name": "Giant Scorpion",
  "size": "Large",
  "type": "beast",
  "ac": 15,
  "hp": 52,
  "hd": "7d10+14",
  "speed": {
   "walk": "40 ft."
  },
  "ab": [
   15,
   13,
   15,
   1,
   9,
   3
  ],
  "prof": [],
  "senses": "blindsight 60 ft., passive perception 9",
  "res": [],
  "imm": [],
  "cimm": [],
  "lang": "",
  "cr": 3,
  "xp": 700,
  "traits": [],
  "acts": [
   [
    "Claw",
    "Melee Weapon Attack: +4 to hit, reach 5 ft., one target. Hit: 6 (1d8 + 2) bludgeoning damage, and the target is grappled (escape DC 12). The scorpion has two claws, each of which can grapple only one target."
   ],
   [
    "Multiattack",
    "The scorpion makes three attacks: two with its claws and one with its sting."
   ],
   [
    "Sting",
    "Melee Weapon Attack: +4 to hit, reach 5 ft., one creature. Hit: 7 (1d10 + 2) piercing damage, and the target must make a DC 12 Constitution saving throw, taking 22 (4d10) poison damage on a failed save, or half as much damage on a successful one."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Claw",
    "n": 2,
    "hit": 4,
    "dice": [
     "1d8+2"
    ]
   },
   {
    "name": "Sting",
    "n": 1,
    "hit": 4,
    "dice": [
     "1d10+2"
    ]
   }
  ]
 },
 "shield-guardian": {
  "name": "Shield Guardian",
  "size": "Large",
  "type": "construct",
  "ac": 17,
  "hp": 142,
  "hd": "15d10+60",
  "speed": {
   "walk": "30 ft."
  },
  "ab": [
   18,
   8,
   18,
   7,
   10,
   3
  ],
  "prof": [],
  "senses": "blindsight 10 ft., darkvision 60 ft., passive perception 10",
  "res": [],
  "imm": [
   "poison"
  ],
  "cimm": [
   "Charmed",
   "Exhaustion",
   "Frightened",
   "Paralyzed",
   "Poisoned"
  ],
  "lang": "understands commands given in any language but can't speak",
  "cr": 7,
  "xp": 2900,
  "traits": [
   [
    "Bound",
    "The shield guardian is magically bound to an amulet. As long as the guardian and its amulet are on the same plane of existence, the amulet's wearer can telepathically call the guardian to travel to it, and the guardian knows the distance and direction to the amulet. If the guardian is within 60 feet of the amulet's wearer, half of any damage the wearer takes (rounded up) is transferred to the guardian."
   ],
   [
    "Regeneration",
    "The shield guardian regains 10 hit points at the start of its turn if it has at least 1 hit. point."
   ],
   [
    "Spell Storing",
    "A spellcaster who wears the shield guardian's amulet can cause the guardian to store one spell of 4th level or lower. To do so, the wearer must cast the spell on the guardian. The spell has no effect but is stored within the guardian. When commanded to do so by the wearer or when a situation arises that was predefined by the spellcaster, the guardian casts the stored spell with any parameters set by the original caster, requiring no components. When the spell is cast or a new spell is stored, any previously stored spell is lost."
   ]
  ],
  "acts": [
   [
    "Multiattack",
    "The guardian makes two fist attacks."
   ],
   [
    "Fist",
    "Melee Weapon Attack: +7 to hit, reach 5 ft., one target. Hit: 11 (2d6 + 4) bludgeoning damage."
   ]
  ],
  "react": [
   [
    "Shield",
    "When a creature makes an attack against the wearer of the guardian's amulet, the guardian grants a +2 bonus to the wearer's AC if the guardian is within 5 feet of the wearer."
   ]
  ],
  "atk": [
   {
    "name": "Fist",
    "n": 2,
    "hit": 7,
    "dice": [
     "2d6+4"
    ]
   }
  ]
 },
 "gladiator": {
  "name": "Gladiator",
  "size": "Medium",
  "type": "humanoid",
  "ac": 16,
  "hp": 112,
  "hd": "15d8+45",
  "speed": {
   "walk": "30 ft."
  },
  "ab": [
   18,
   15,
   16,
   10,
   12,
   15
  ],
  "prof": [
   "Save STR +7",
   "Save DEX +5",
   "Save CON +6",
   "Athletics +10",
   "Intimidation +5"
  ],
  "senses": "passive perception 11",
  "res": [],
  "imm": [],
  "cimm": [],
  "lang": "any one language (usually Common)",
  "cr": 5,
  "xp": 1800,
  "traits": [
   [
    "Brave",
    "The gladiator has advantage on saving throws against being frightened."
   ],
   [
    "Brute",
    "A melee weapon deals one extra die of its damage when the gladiator hits with it (included in the attack)."
   ]
  ],
  "acts": [
   [
    "Multiattack",
    "The gladiator makes three melee attacks or two ranged attacks."
   ],
   [
    "Spear",
    "Melee or Ranged Weapon Attack: +7 to hit, reach 5 ft. or range 20/60 ft., one target. Hit: 11 (2d6 + 4) piercing damage, or 13 (2d8 + 4) piercing damage if used with two hands to make a melee attack."
   ],
   [
    "Shield Bash",
    "Melee Weapon Attack: +7 to hit, reach 5 ft., one creature. Hit: 9 (2d4 + 4) bludgeoning damage. If the target is a Medium or smaller creature, it must succeed on a DC 15 Strength saving throw or be knocked prone."
   ]
  ],
  "react": [
   [
    "Parry",
    "The gladiator adds 3 to its AC against one melee attack that would hit it. To do so, the gladiator must see the attacker and be wielding a melee weapon."
   ]
  ],
  "atk": [
   {
    "name": "Spear",
    "n": 3,
    "hit": 7,
    "dice": [
     "2d6+4"
    ]
   }
  ]
 },
 "wyvern": {
  "name": "Wyvern",
  "size": "Large",
  "type": "dragon",
  "ac": 13,
  "hp": 110,
  "hd": "13d10+39",
  "speed": {
   "walk": "20 ft.",
   "fly": "80 ft."
  },
  "ab": [
   19,
   10,
   16,
   5,
   12,
   6
  ],
  "prof": [
   "Perception +4"
  ],
  "senses": "darkvision 60 ft., passive perception 14",
  "res": [],
  "imm": [],
  "cimm": [],
  "lang": "",
  "cr": 6,
  "xp": 2300,
  "traits": [],
  "acts": [
   [
    "Multiattack",
    "The wyvern makes two attacks: one with its bite and one with its stinger. While flying, it can use its claws in place of one other attack."
   ],
   [
    "Bite",
    "Melee Weapon Attack: +7 to hit, reach 10 ft., one creature. Hit: 11 (2d6 + 4) piercing damage."
   ],
   [
    "Claws",
    "Melee Weapon Attack: +7 to hit, reach 5 ft., one target. Hit: 13 (2d8 + 4) slashing damage."
   ],
   [
    "Stinger",
    "Melee Weapon Attack: +7 to hit, reach 10 ft., one creature. Hit: 11 (2d6 + 4) piercing damage. The target must make a DC 15 Constitution saving throw, taking 24 (7d6) poison damage on a failed save, or half as much damage on a successful one."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Bite",
    "n": 1,
    "hit": 7,
    "dice": [
     "2d6+4"
    ]
   },
   {
    "name": "Stinger",
    "n": 1,
    "hit": 7,
    "dice": [
     "2d6+4"
    ]
   }
  ]
 },
 "fire-elemental": {
  "name": "Fire Elemental",
  "size": "Large",
  "type": "elemental",
  "ac": 13,
  "hp": 102,
  "hd": "12d10+36",
  "speed": {
   "walk": "50 ft."
  },
  "ab": [
   10,
   17,
   16,
   6,
   10,
   7
  ],
  "prof": [],
  "senses": "darkvision 60 ft., passive perception 10",
  "res": [
   "bludgeoning, piercing, and slashing from nonmagical weapons"
  ],
  "imm": [
   "fire",
   "poison"
  ],
  "cimm": [
   "Exhaustion",
   "Grappled",
   "Paralyzed",
   "Petrified",
   "Poisoned",
   "Prone",
   "Restrained",
   "Unconscious"
  ],
  "lang": "Ignan",
  "cr": 5,
  "xp": 1800,
  "traits": [
   [
    "Fire Form",
    "The elemental can move through a space as narrow as 1 inch wide without squeezing. A creature that touches the elemental or hits it with a melee attack while within 5 ft. of it takes 5 (1d10) fire damage. In addition, the elemental can enter a hostile creature's space and stop there. The first time it enters a creature's space on a turn, that creature takes 5 (1d10) fire damage and catches fire; until someone takes an action to douse the fire, the creature takes 5 (1d10) fire damage at the start of each of its turns."
   ],
   [
    "Illumination",
    "The elemental sheds bright light in a 30-foot radius and dim light in an additional 30 ft.."
   ],
   [
    "Water Susceptibility",
    "For every 5 ft. the elemental moves in water, or for every gallon of water splashed on it, it takes 1 cold damage."
   ]
  ],
  "acts": [
   [
    "Multiattack",
    "The elemental makes two touch attacks."
   ],
   [
    "Touch",
    "Melee Weapon Attack: +6 to hit, reach 5 ft., one target. Hit: 10 (2d6 + 3) fire damage. If the target is a creature or a flammable object, it ignites. Until a creature takes an action to douse the fire, the target takes 5 (1d10) fire damage at the start of each of its turns."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Touch",
    "n": 2,
    "hit": 6,
    "dice": [
     "2d6+3"
    ]
   }
  ]
 },
 "wraith": {
  "name": "Wraith",
  "size": "Medium",
  "type": "undead",
  "ac": 13,
  "hp": 67,
  "hd": "9d8+27",
  "speed": {
   "walk": "0 ft.",
   "fly": "60 ft.",
   "hover": true
  },
  "ab": [
   6,
   16,
   16,
   12,
   14,
   15
  ],
  "prof": [],
  "senses": "darkvision 60 ft., passive perception 12",
  "res": [
   "acid",
   "cold",
   "fire",
   "lightning",
   "thunder",
   "bludgeoning, piercing, and slashing from nonmagical weapons that aren't silvered"
  ],
  "imm": [
   "necrotic",
   "poison"
  ],
  "cimm": [
   "Charmed",
   "Exhaustion",
   "Grappled",
   "Paralyzed",
   "Petrified",
   "Poisoned",
   "Prone",
   "Restrained"
  ],
  "lang": "the languages it knew in life",
  "cr": 5,
  "xp": 1800,
  "traits": [
   [
    "Incorporeal Movement",
    "The wraith can move through other creatures and objects as if they were difficult terrain. It takes 5 (1d10) force damage if it ends its turn inside an object."
   ],
   [
    "Sunlight Sensitivity",
    "While in sunlight, the wraith has disadvantage on attack rolls, as well as on Wisdom (Perception) checks that rely on sight."
   ]
  ],
  "acts": [
   [
    "Life Drain",
    "Melee Weapon Attack: +6 to hit, reach 5 ft., one creature. Hit: 21 (4d8 + 3) necrotic damage. The target must succeed on a DC 14 Constitution saving throw or its hit point maximum is reduced by an amount equal to the damage taken. This reduction lasts until the target finishes a long rest. The target dies if this effect reduces its hit point maximum to 0."
   ],
   [
    "Create Specter",
    "The wraith targets a humanoid within 10 feet of it that has been dead for no longer than 1 minute and died violently. The target's spirit rises as a specter in the space of its corpse or in the nearest unoccupied space. The specter is under the wraith's control. The wraith can have no more than seven specters under its control at one time."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Life Drain",
    "n": 1,
    "hit": 6,
    "dice": [
     "4d8+3"
    ]
   }
  ]
 },
 "stone-golem": {
  "name": "Stone Golem",
  "size": "Large",
  "type": "construct",
  "ac": 17,
  "hp": 178,
  "hd": "17d10+85",
  "speed": {
   "walk": "30 ft."
  },
  "ab": [
   22,
   9,
   20,
   3,
   11,
   1
  ],
  "prof": [],
  "senses": "darkvision 120 ft., passive perception 10",
  "res": [],
  "imm": [
   "poison",
   "psychic",
   "bludgeoning, piercing, and slashing from nonmagical weapons that aren't adamantine"
  ],
  "cimm": [
   "Charmed",
   "Exhaustion",
   "Frightened",
   "Paralyzed",
   "Petrified",
   "Poisoned"
  ],
  "lang": "understands the languages of its creator but can't speak",
  "cr": 10,
  "xp": 5900,
  "traits": [
   [
    "Immutable Form",
    "The golem is immune to any spell or effect that would alter its form."
   ],
   [
    "Magic Resistance",
    "The golem has advantage on saving throws against spells and other magical effects."
   ],
   [
    "Magic Weapons",
    "The golem's weapon attacks are magical."
   ]
  ],
  "acts": [
   [
    "Multiattack",
    "The golem makes two slam attacks."
   ],
   [
    "Slam",
    "Melee Weapon Attack: +10 to hit, reach 5 ft., one target. Hit: 19 (3d8 + 6) bludgeoning damage."
   ],
   [
    "Slow",
    "The golem targets one or more creatures it can see within 10 ft. of it. Each target must make a DC 17 Wisdom saving throw against this magic. On a failed save, a target can't use reactions, its speed is halved, and it can't make more than one attack on its turn. In addition, the target can take either an action or a bonus action on its turn, not both. These effects last for 1 minute. A target can repeat the saving throw at the end of each of its turns, ending the effect on itself on a success."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Slam",
    "n": 2,
    "hit": 10,
    "dice": [
     "3d8+6"
    ]
   }
  ]
 },
 "water-elemental": {
  "name": "Water Elemental",
  "size": "Large",
  "type": "elemental",
  "ac": 14,
  "hp": 114,
  "hd": "12d10+48",
  "speed": {
   "walk": "30 ft.",
   "swim": "90 ft."
  },
  "ab": [
   18,
   14,
   18,
   5,
   10,
   8
  ],
  "prof": [],
  "senses": "darkvision 60 ft., passive perception 10",
  "res": [
   "acid",
   "bludgeoning, piercing, and slashing from nonmagical weapons"
  ],
  "imm": [
   "poison"
  ],
  "cimm": [
   "Exhaustion",
   "Grappled",
   "Paralyzed",
   "Petrified",
   "Poisoned",
   "Prone",
   "Restrained",
   "Unconscious"
  ],
  "lang": "Aquan",
  "cr": 5,
  "xp": 1800,
  "traits": [
   [
    "Water Form",
    "The elemental can enter a hostile creature's space and stop there. It can move through a space as narrow as 1 inch wide without squeezing."
   ],
   [
    "Freeze",
    "If the elemental takes cold damage, it partially freezes; its speed is reduced by 20 ft. until the end of its next turn."
   ]
  ],
  "acts": [
   [
    "Multiattack",
    "The elemental makes two slam attacks."
   ],
   [
    "Slam",
    "Melee Weapon Attack: +7 to hit, reach 5 ft., one target. Hit: 13 (2d8 + 4) bludgeoning damage."
   ],
   [
    "Whelm",
    "Each creature in the elemental's space must make a DC 15 Strength saving throw. On a failure, a target takes 13 (2d8 + 4) bludgeoning damage. If it is Large or smaller, it is also grappled (escape DC 14). Until this grapple ends, the target is restrained and unable to breathe unless it can breathe water. If the saving throw is successful, the target is pushed out of the elemental's space.\nThe elemental can grapple one Large creature or up to two Medium or smaller creatures at one time. At the start of each of the elemental's turns, each target grappled by it takes 13 (2d8 + 4) bludgeoning damage. A creature within 5 feet of the elemental can pull a creature or object out of it by taking an action to make a DC 14 Strength and succeeding."
   ]
  ],
  "react": [],
  "atk": [
   {
    "name": "Slam",
    "n": 2,
    "hit": 7,
    "dice": [
     "2d8+4"
    ]
   }
  ]
 }
};if(typeof module!=="undefined")module.exports=SRD;else r.SRD=SRD})(typeof window!=="undefined"?window:this);
