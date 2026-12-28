(() => {
  'use strict';

  // Helper to keep the 115+ real fridge foods database clean, accurate, and maintainable.
  // Shelf-life figures follow conservative Health Canada / USDA home-refrigeration guidance (1–4°C / 34–40°F).
  const DEFAULTS = {
    Fruits: {
      zone: 'Crisper Drawer (Low Humidity)', tempC: '1–4°C', tempF: '34–40°F',
      labelType: 'BEST BEFORE',
      freshnessCheck: 'Check for firm skin, fresh aroma, and no soft wet spots or visible mold. Discard moldy pieces immediately.',
      storageTip: 'Keep unwashed until ready to eat. Store away from ethylene-producing fruit when possible.',
      freezeTip: 'Wash, dry thoroughly, slice, and freeze flat on a tray before bagging for up to 6 months.'
    },
    Vegetables: {
      zone: 'Crisper Drawer (High Humidity)', tempC: '1–3°C', tempF: '34–38°F',
      labelType: 'BEST BEFORE',
      freshnessCheck: 'Firmness and clean smell indicate freshness. Discard slimy, mushy, or sour-smelling portions.',
      storageTip: 'Pat dry and store with a paper towel to absorb excess condensation inside bags or containers.',
      freezeTip: 'Blanch most veggies 2–3 minutes in boiling water, cool in ice water, drain, and freeze flat.'
    },
    'Meat & Protein': {
      zone: 'Bottom Shelf (Coldest Spot)', tempC: '0–2°C', tempF: '32–36°F',
      labelType: 'USE BY',
      freshnessCheck: 'Check for neutral smell and firm texture. Discard immediately if sour, sulfur-like, sticky, or discolored.',
      storageTip: 'Always store on a rimmed tray on the bottom shelf so raw juices cannot drip onto ready-to-eat foods.',
      freezeTip: 'Wrap tightly in plastic or freezer paper, press out air, label with date, and freeze at -18°C (0°F).'
    },
    'Dairy & Eggs': {
      zone: 'Top or Middle Interior Shelf', tempC: '2–4°C', tempF: '35–39°F',
      labelType: 'BEST BEFORE',
      freshnessCheck: 'Check smell and surface before eating. Discard any dairy with pink/green mold, fizzing, or sour curdling.',
      storageTip: 'Avoid storing milk and eggs in the fridge door where temperatures swing each time the door opens.',
      freezeTip: 'Hard cheeses freeze well grated; milk/oat milk freezes well for baking or smoothies.'
    },
    'Snacks & Dips': {
      zone: 'Middle Shelf (Visible Front)', tempC: '2–4°C', tempF: '35–40°F',
      labelType: 'BEST BEFORE',
      freshnessCheck: 'Always use a clean spoon to scoop dips. Discard if lid swells, bubbles form, or mold appears.',
      storageTip: 'Keep opened dips tightly sealed at the front of the middle shelf so they are easy to finish.',
      freezeTip: 'Check individual item notes—cream-based dips may separate when thawed.'
    },
    'Deli & Breads': {
      zone: 'Middle Shelf', tempC: '2–4°C', tempF: '35–40°F',
      labelType: 'USE BY',
      freshnessCheck: 'Check for slimy film, tangy/sour odor, or dry cracking. Use deli meats promptly once opened.',
      storageTip: 'Squeeze air out of zip bags and store deli meats cold inside the meat drawer when available.',
      freezeTip: 'Wrap sliced portions with parchment between layers for quick thawing.'
    },
    'Sauces & Condiments': {
      zone: 'Door Shelf', tempC: '3–6°C', tempF: '38–42°F',
      labelType: 'BEST BEFORE',
      freshnessCheck: 'Acidic condiments last longer; still discard if odor turns sharp/fermented or mold appears on the rim.',
      storageTip: 'Wipe jar rims clean before closing to reduce mold risk around the cap.',
      freezeTip: 'Most sauces freeze well in small silicone cubes for quick weeknight cooking.'
    },
    Drinks: {
      zone: 'Upper Shelf / Door', tempC: '2–4°C', tempF: '35–40°F',
      labelType: 'BEST BEFORE',
      freshnessCheck: 'Shake gently and check for off odor, fizzing (when flat), or carton bulging.',
      storageTip: 'Keep cartons tightly capped and upright toward the back for steadier chill.',
      freezeTip: 'Freeze extras in ice-cube trays for smoothies or iced coffee.'
    },
    Leftovers: {
      zone: 'Top Front Shelf (Eye Level)', tempC: '2–4°C', tempF: '35–39°F',
      labelType: 'LEFTOVER',
      freshnessCheck: 'Cooked leftovers stay safest 3–4 days. Reheat thoroughly to 74°C (165°F). When in doubt, discard.',
      storageTip: 'Use shallow clear containers so leftovers cool fast and never hide behind jars.',
      freezeTip: 'Portion and freeze within 48 hours of cooking for best taste.'
    }
  };

  function item(id, name, category, daysLeft, value, qty, extra = {}) {
    const base = DEFAULTS[category] || DEFAULTS.Vegetables;
    return {
      id,
      name,
      category,
      daysLeft,
      value,
      qty,
      img: extra.img || null,
      aliases: extra.aliases || [],
      labelType: extra.labelType || base.labelType,
      zone: extra.zone || base.zone,
      tempC: extra.tempC || base.tempC,
      tempF: extra.tempF || base.tempF,
      allergens: extra.allergens || [],
      openedStatus: extra.openedStatus || 'Stored chilled',
      riskNote: extra.riskNote || `${base.labelType === 'USE BY' ? 'Safety-sensitive item.' : 'Quality declines fastest after opening.'} Aim to use or freeze within ${daysLeft} day${daysLeft === 1 ? '' : 's'}.`,
      freshnessCheck: extra.freshnessCheck || base.freshnessCheck,
      storageTip: extra.storageTip || base.storageTip,
      freezeTip: extra.freezeTip || base.freezeTip
    };
  }

  // 116 real items people commonly keep in their refrigerator
  const FOOD_CATALOG = [
    // --- FRUITS (16) ---
    item('strawberries', 'Strawberries', 'Fruits', 2, 5.49, '1 clamshell (454 g)', { img: './assets/ing_strawberries.jpg', aliases: ['berry', 'berries'] }),
    item('blueberries', 'Blueberries', 'Fruits', 5, 4.79, '1 pint (310 g)', { img: './assets/ing_blueberries.jpg', aliases: ['berry', 'berries'] }),
    item('raspberries', 'Raspberries', 'Fruits', 2, 4.99, '170 g clamshell', { img: './assets/ing_raspberries.jpg', aliases: ['berry', 'berries'] }),
    item('blackberries', 'Blackberries', 'Fruits', 3, 4.99, '170 g clamshell', { aliases: ['berry', 'berries'] }),
    item('apples', 'Crisp Apples', 'Fruits', 14, 5.99, '4–6 apples', { aliases: ['gala', 'honeycrisp', 'fuji'] }),
    item('grapes', 'Seedless Grapes', 'Fruits', 7, 5.49, '500 g bag', { aliases: ['red grapes', 'green grapes'] }),
    item('lemons', 'Lemons', 'Fruits', 12, 2.49, '3 lemons', { aliases: ['lemon', 'citrus'] }),
    item('limes', 'Limes', 'Fruits', 10, 2.29, '4 limes', { aliases: ['lime', 'citrus'] }),
    item('oranges', 'Navel Oranges', 'Fruits', 14, 5.99, '4 oranges', { aliases: ['orange', 'citrus', 'mandarin'] }),
    item('avocado', 'Ripe Avocados', 'Fruits', 2, 3.50, '2 medium', { img: './assets/ing_avocado.jpg', aliases: ['avocados', 'guac'], riskNote: 'Fully ripe avocados turn brown and fibrous fast at room temperature. Chill to buy 3–4 days.' }),
    item('pears', 'Bartlett Pears', 'Fruits', 5, 4.49, '4 pears', { aliases: ['pear'] }),
    item('peaches', 'Peaches', 'Fruits', 3, 5.29, '4 peaches', { aliases: ['peach', 'nectarine'] }),
    item('mango', 'Mango', 'Fruits', 4, 2.49, '1 ripe mango', { aliases: ['mangoes'] }),
    item('pineapple', 'Cut Pineapple', 'Fruits', 3, 5.99, '1 container', { aliases: ['pineapple chunks'] }),
    item('melon', 'Watermelon Cubes', 'Fruits', 3, 6.49, '1 container', { aliases: ['cantaloupe', 'honeydew', 'melon'] }),
    item('kiwis', 'Kiwis', 'Fruits', 7, 4.29, '4 kiwis', { aliases: ['kiwi'] }),

    // --- VEGETABLES (26) ---
    item('spinach', 'Baby Spinach', 'Vegetables', 2, 4.50, '142 g bag', { img: './assets/ing_spinach.jpg', aliases: ['greens', 'leafy greens'] }),
    item('arugula', 'Arugula', 'Vegetables', 2, 4.29, '142 g clamshell', { aliases: ['rocket', 'salad greens'] }),
    item('romaine', 'Romaine Lettuce', 'Vegetables', 5, 4.49, '3-pack hearts', { aliases: ['lettuce', 'salad'] }),
    item('mixed_greens', 'Spring Salad Mix', 'Vegetables', 2, 4.79, '142 g box', { aliases: ['salad', 'greens'] }),
    item('kale', 'Tuscan Kale', 'Vegetables', 5, 3.49, '1 bunch', { aliases: ['lacinato kale', 'greens'] }),
    item('broccoli', 'Broccoli Crown', 'Vegetables', 4, 2.89, '1 large crown', { img: './assets/ing_broccoli.jpg', aliases: ['florets'] }),
    item('cauliflower', 'Cauliflower', 'Vegetables', 5, 4.49, '1 medium head', { aliases: ['cauli'] }),
    item('carrots', 'Carrots', 'Vegetables', 14, 3.29, '900 g bag', { aliases: ['baby carrots', 'carrot'] }),
    item('celery', 'Celery Stalks', 'Vegetables', 8, 3.49, '1 bunch', { aliases: ['celery heart'] }),
    item('cucumber', 'English Cucumber', 'Vegetables', 5, 2.29, '1 cucumber', { aliases: ['cuke'] }),
    item('bell_pepper', 'Bell Peppers', 'Vegetables', 6, 4.99, '3 mixed peppers', { aliases: ['red pepper', 'capsicum', 'peppers'] }),
    item('cherry_tomatoes', 'Cherry Tomatoes', 'Vegetables', 5, 3.99, '283 g pint', { aliases: ['tomatoes', 'grape tomatoes'] }),
    item('tomatoes', 'Vine Tomatoes', 'Vegetables', 4, 3.99, '4 medium', { aliases: ['tomato', 'roma tomato'] }),
    item('mushrooms', 'Cremini Mushrooms', 'Vegetables', 3, 3.49, '227 g pack', { img: './assets/ing_mushrooms.jpg', aliases: ['mushroom', 'button mushrooms'] }),
    item('zucchini', 'Zucchini', 'Vegetables', 5, 2.99, '2 medium', { aliases: ['courgette'] }),
    item('green_beans', 'Green Beans', 'Vegetables', 4, 3.99, '340 g bag', { aliases: ['string beans'] }),
    item('asparagus', 'Asparagus', 'Vegetables', 3, 4.99, '1 bunch', { aliases: ['asparagus spears'] }),
    item('green_onion', 'Green Onions', 'Vegetables', 4, 1.49, '1 bunch', { aliases: ['scallions', 'spring onion'] }),
    item('red_onion', 'Red Onion', 'Vegetables', 14, 1.99, '1 large onion', { aliases: ['onion', 'yellow onion'] }),
    item('garlic', 'Garlic Bulb', 'Vegetables', 21, 1.29, '1 bulb', { aliases: ['garlic cloves'] }),
    item('ginger', 'Fresh Ginger Root', 'Vegetables', 14, 1.99, '1 knob', { aliases: ['ginger'] }),
    item('cilantro', 'Fresh Cilantro', 'Vegetables', 3, 1.99, '1 bunch', { img: './assets/ing_cilantro.jpg', aliases: ['coriander', 'herbs'] }),
    item('parsley', 'Fresh Parsley', 'Vegetables', 4, 1.99, '1 bunch', { aliases: ['herbs', 'flat-leaf parsley'] }),
    item('basil', 'Fresh Basil', 'Vegetables', 2, 2.99, '1 clamshell', { aliases: ['herbs'] }),
    item('jalapeno', 'Jalapeño Peppers', 'Vegetables', 7, 1.49, '3 peppers', { aliases: ['chili', 'spicy pepper'] }),
    item('cabbage', 'Green Cabbage', 'Vegetables', 14, 2.99, '1 small head', { aliases: ['slaw', 'purple cabbage'] }),
    item('sweet_potato', 'Sweet Potatoes', 'Vegetables', 14, 3.99, '2 medium', { aliases: ['yams'] }),
    item('potatoes', 'Yukon Gold Potatoes', 'Vegetables', 18, 4.99, '1.3 kg bag', { aliases: ['potato', 'spuds'] }),
    item('brussels', 'Brussels Sprouts', 'Vegetables', 5, 4.49, '340 g bag', { aliases: ['sprouts'] }),
    item('corn', 'Sweet Corn', 'Vegetables', 3, 3.99, '3 cobs', { aliases: ['corn on the cob'] }),

    // --- MEAT & PROTEIN (18) ---
    item('chicken', 'Chicken Thighs', 'Meat & Protein', 2, 7.40, '340 g pack', { img: './assets/ing_chicken.jpg', aliases: ['chicken', 'poultry'] }),
    item('chicken_breast', 'Chicken Breasts', 'Meat & Protein', 2, 8.99, '2 breasts (~450 g)', { aliases: ['chicken', 'poultry'] }),
    item('ground_beef', 'Lean Ground Beef', 'Meat & Protein', 2, 7.99, '454 g pack', { aliases: ['beef', 'mince', 'hamburger'] }),
    item('ground_turkey', 'Ground Turkey', 'Meat & Protein', 2, 6.99, '454 g pack', { aliases: ['turkey'] }),
    item('pork_chops', 'Pork Chops', 'Meat & Protein', 2, 7.49, '2 chops', { aliases: ['pork'] }),
    item('bacon', 'Smoked Bacon', 'Meat & Protein', 7, 6.99, '375 g pack', { aliases: ['pork', 'breakfast'] }),
    item('sausage', 'Italian Sausages', 'Meat & Protein', 3, 6.99, '4 links', { aliases: ['sausages', 'bratwurst'] }),
    item('salmon', 'Salmon Fillets', 'Meat & Protein', 1, 11.99, '2 fillets (300 g)', { aliases: ['fish', 'seafood'], riskNote: 'Raw fish spoils fast. Cook to 70°C (158°F) or freeze within 24 hours.' }),
    item('shrimp', 'Raw Peeled Shrimp', 'Meat & Protein', 1, 9.99, '340 g pack', { aliases: ['prawns', 'seafood'] }),
    item('cod', 'White Fish (Cod/Tilapia)', 'Meat & Protein', 1, 8.49, '2 fillets', { aliases: ['fish', 'tilapia', 'haddock'] }),
    item('steak', 'Sirloin Steak', 'Meat & Protein', 3, 12.99, '300 g steak', { aliases: ['beef', 'steak'] }),
    item('tofu', 'Extra-Firm Tofu', 'Meat & Protein', 5, 3.29, '454 g block', { aliases: ['bean curd', 'vegan'], allergens: ['Soy'], labelType: 'BEST BEFORE', storageTip: 'Once opened, submerge in fresh cold water inside a lidded container and change water every 2 days.' }),
    item('tempeh', 'Tempeh', 'Meat & Protein', 6, 4.49, '227 g pack', { aliases: ['vegan'], allergens: ['Soy'], labelType: 'BEST BEFORE' }),
    item('black_beans', 'Cooked Black Beans', 'Meat & Protein', 4, 1.99, '1½ cups', { aliases: ['beans', 'legumes'], labelType: 'BEST BEFORE' }),
    item('chickpeas', 'Cooked Chickpeas', 'Meat & Protein', 4, 1.99, '1½ cups', { aliases: ['garbanzo beans'], labelType: 'BEST BEFORE' }),
    item('edamame', 'Shelled Edamame', 'Meat & Protein', 4, 3.99, '2 cups', { aliases: ['soybeans'], allergens: ['Soy'], labelType: 'BEST BEFORE' }),
    item('rotisserie', 'Rotisserie Chicken', 'Meat & Protein', 3, 9.99, '½ cooked bird', { aliases: ['cooked chicken'], labelType: 'LEFTOVER' }),
    item('tuna_salad', 'Prepared Tuna Salad', 'Meat & Protein', 2, 4.99, '1 container', { aliases: ['tuna'], labelType: 'USE BY' }),

    // --- DAIRY & EGGS (16) ---
    item('eggs', 'Large Eggs', 'Dairy & Eggs', 10, 4.49, '12-pack carton', { img: './assets/ing_eggs.jpg', aliases: ['egg'], allergens: ['Eggs'] }),
    item('milk', '2% Dairy Milk', 'Dairy & Eggs', 6, 5.49, '2 L carton', { aliases: ['whole milk', 'skim milk'], allergens: ['Dairy'] }),
    item('oatmilk', 'Oat Milk', 'Dairy & Eggs', 8, 4.49, '946 mL carton', { img: './assets/ing_oatmilk.jpg', aliases: ['milk', 'oat'], allergens: [] }),
    item('almond_milk', 'Almond Milk', 'Dairy & Eggs', 8, 4.29, '946 mL carton', { aliases: ['milk', 'almond'], allergens: ['Tree Nuts'] }),
    item('yogurt', 'Plain Greek Yogurt', 'Dairy & Eggs', 5, 4.99, '750 g tub', { img: './assets/ing_yogurt.jpg', aliases: ['yoghurt'], allergens: ['Dairy'] }),
    item('vanilla_yogurt', 'Vanilla Yogurt', 'Dairy & Eggs', 5, 4.99, '650 g tub', { aliases: ['yogurt'], allergens: ['Dairy'] }),
    item('feta', 'Block Feta Cheese', 'Dairy & Eggs', 12, 4.99, '200 g block', { img: './assets/ing_feta.jpg', aliases: ['cheese', 'feta'], allergens: ['Dairy'] }),
    item('cheddar', 'Sharp Cheddar', 'Dairy & Eggs', 18, 6.49, '400 g block', { aliases: ['cheese'], allergens: ['Dairy'] }),
    item('mozzarella', 'Mozzarella Cheese', 'Dairy & Eggs', 10, 5.99, '340 g block', { aliases: ['mozz', 'cheese'], allergens: ['Dairy'] }),
    item('parmesan', 'Parmesan Wedge', 'Dairy & Eggs', 30, 6.99, '150 g wedge', { aliases: ['parm', 'cheese'], allergens: ['Dairy'] }),
    item('cream_cheese', 'Cream Cheese', 'Dairy & Eggs', 10, 4.49, '250 g tub', { aliases: ['cheese', 'bagel spread'], allergens: ['Dairy'] }),
    item('sour_cream', 'Sour Cream', 'Dairy & Eggs', 7, 3.49, '500 mL tub', { aliases: ['dairy'], allergens: ['Dairy'] }),
    item('cottage_cheese', 'Cottage Cheese', 'Dairy & Eggs', 5, 4.49, '500 g tub', { aliases: ['dairy'], allergens: ['Dairy'] }),
    item('butter', 'Salted Butter', 'Dairy & Eggs', 30, 5.99, '454 g block', { aliases: ['margarine'], allergens: ['Dairy'] }),
    item('heavy_cream', 'Whipping Cream (35%)', 'Dairy & Eggs', 5, 4.49, '473 mL carton', { aliases: ['heavy cream', 'cream'], allergens: ['Dairy'] }),
    item('ricotta', 'Ricotta Cheese', 'Dairy & Eggs', 4, 4.99, '475 g tub', { aliases: ['cheese'], allergens: ['Dairy'] }),

    // --- SNACKS & DIPS (10) ---
    item('hummus', 'Classic Hummus', 'Snacks & Dips', 5, 4.49, '283 g tub', { aliases: ['dip', 'chickpea dip'] }),
    item('guacamole', 'Fresh Guacamole', 'Snacks & Dips', 2, 4.99, '227 g tub', { aliases: ['guac', 'dip'] }),
    item('tzatziki', 'Tzatziki Dip', 'Snacks & Dips', 4, 4.79, '227 g tub', { aliases: ['yogurt dip'], allergens: ['Dairy'] }),
    item('cheese_strings', 'Cheese Strings', 'Snacks & Dips', 14, 5.99, '8-pack', { aliases: ['snack', 'string cheese'], allergens: ['Dairy'] }),
    item('hard_boiled_eggs', 'Hard-Boiled Eggs', 'Snacks & Dips', 5, 3.99, '4 peeled eggs', { aliases: ['snack', 'eggs'], allergens: ['Eggs'], labelType: 'LEFTOVER' }),
    item('salsa', 'Fire-Roasted Salsa', 'Snacks & Dips', 10, 3.99, '430 mL jar', { img: './assets/ing_salsa.jpg', aliases: ['dip', 'salsa'] }),
    item('pesto', 'Basil Pesto', 'Snacks & Dips', 6, 5.49, '190 g jar', { aliases: ['sauce', 'dip'], allergens: ['Dairy', 'Tree Nuts'] }),
    item('olives', 'Kalamata Olives', 'Snacks & Dips', 21, 4.99, '1 jar', { aliases: ['snack', 'olives'] }),
    item('pickles', 'Dill Pickles', 'Snacks & Dips', 45, 4.49, '1 jar', { aliases: ['snack', 'pickle'] }),
    item('cut_veggies', 'Snack Veggie Tray', 'Snacks & Dips', 3, 6.99, '1 tray', { aliases: ['carrots', 'celery', 'snack'] }),

    // --- DELI & BREADS (7) ---
    item('turkey_deli', 'Sliced Turkey Breast', 'Deli & Breads', 4, 5.99, '175 g pack', { aliases: ['deli meat', 'lunch meat'] }),
    item('ham_deli', 'Honey Ham Slices', 'Deli & Breads', 4, 5.49, '175 g pack', { aliases: ['deli meat', 'ham'] }),
    item('sourdough', 'Sourdough Bread', 'Deli & Breads', 5, 5.49, '1 loaf', { aliases: ['bread', 'toast'], allergens: ['Gluten'] }),
    item('tortillas', 'Flour Tortillas', 'Deli & Breads', 10, 4.29, '8-pack wraps', { aliases: ['wraps', 'burrito'], allergens: ['Gluten'] }),
    item('pita', 'Pita Bread', 'Deli & Breads', 5, 3.99, '6-pack', { aliases: ['flatbread', 'pita'], allergens: ['Gluten'] }),
    item('bagels', 'Bagels', 'Deli & Breads', 6, 4.49, '6-pack', { aliases: ['bread', 'breakfast'], allergens: ['Gluten'] }),
    item('naan', 'Garlic Naan', 'Deli & Breads', 5, 4.49, '4-pack', { aliases: ['flatbread', 'bread'], allergens: ['Gluten', 'Dairy'] }),

    // --- SAUCES & CONDIMENTS (8) ---
    item('soy_sauce', 'Soy Sauce', 'Sauces & Condiments', 180, 3.99, '1 bottle', { aliases: ['tamari'], allergens: ['Soy', 'Gluten'] }),
    item('mustard', 'Dijon Mustard', 'Sauces & Condiments', 120, 3.49, '1 jar', { aliases: ['mustard'] }),
    item('mayo', 'Mayonnaise', 'Sauces & Condiments', 60, 5.49, '1 jar', { aliases: ['mayo'], allergens: ['Eggs'] }),
    item('sriracha', 'Hot Sauce / Sriracha', 'Sauces & Condiments', 150, 4.49, '1 bottle', { aliases: ['hot sauce', 'chili sauce'] }),
    item('marinara', 'Marinara Sauce', 'Sauces & Condiments', 5, 4.29, '1 opened jar', { aliases: ['tomato sauce', 'pasta sauce'] }),
    item('tahini', 'Tahini Paste', 'Sauces & Condiments', 60, 6.99, '1 jar', { aliases: ['sesame'] }),
    item('miso', 'White Miso Paste', 'Sauces & Condiments', 90, 5.99, '1 tub', { aliases: ['miso'], allergens: ['Soy'] }),
    item('kimchi', 'Kimchi', 'Sauces & Condiments', 30, 6.49, '1 jar', { aliases: ['fermented cabbage'] }),

    // --- DRINKS (5) ---
    item('orange_juice', 'Fresh Orange Juice', 'Drinks', 5, 4.99, '1.5 L carafe', { aliases: ['oj', 'juice'] }),
    item('cold_brew', 'Cold Brew Coffee', 'Drinks', 7, 5.49, '946 mL bottle', { aliases: ['coffee', 'iced coffee'] }),
    item('kombucha', 'Ginger Kombucha', 'Drinks', 14, 3.99, '473 mL bottle', { aliases: ['drink', 'tea'] }),
    item('broth_chicken', 'Chicken Broth', 'Drinks', 4, 3.49, '900 mL carton', { aliases: ['stock', 'soup base'] }),
    item('broth_veg', 'Vegetable Broth', 'Drinks', 4, 3.49, '900 mL carton', { aliases: ['stock', 'soup base'] }),

    // --- LEFTOVERS & PREPARED (4) ---
    item('cooked_rice', 'Leftover Cooked Rice', 'Leftovers', 3, 2.00, '2 cups cooked', { aliases: ['rice', 'jasmine rice'], riskNote: 'Cool rice quickly and reheat steaming hot to 74°C (165°F). Use within 3 days.' }),
    item('cooked_pasta', 'Leftover Cooked Pasta', 'Leftovers', 3, 2.50, '2 cups cooked', { aliases: ['pasta', 'noodles'], allergens: ['Gluten'] }),
    item('leftover_soup', 'Homemade Soup / Chili', 'Leftovers', 4, 6.50, '1 container', { aliases: ['chili', 'stew', 'soup'] }),
    item('meal_prep_grains', 'Cooked Quinoa / Farro', 'Leftovers', 4, 3.00, '2 cups cooked', { aliases: ['quinoa', 'grains'] })
  ];

  const FOOD_BY_ID = Object.fromEntries(FOOD_CATALOG.map((f) => [f.id, f]));

  const CATEGORIES = [
    'All',
    'Fruits',
    'Vegetables',
    'Meat & Protein',
    'Dairy & Eggs',
    'Snacks & Dips',
    'Deli & Breads',
    'Sauces & Condiments',
    'Drinks',
    'Leftovers'
  ];

  window.UMF_FOODS = FOOD_CATALOG;
  window.UMF_FOOD_MAP = FOOD_BY_ID;
  window.UMF_CATEGORIES = CATEGORIES;
})();
