// Real photographs from Wikipedia articles, fetched by the browser and remembered.
(() => {
  'use strict';
  const O = {blueberries:'Blueberry',raspberries:'Raspberry',blackberries:'Blackberry',strawberries:'Strawberry',grapes:'Grape',lemons:'Lemon',limes:'Lime (fruit)',oranges:'Orange (fruit)',pears:'Pear',peaches:'Peach',melon:'Watermelon',kiwis:'Kiwifruit',mixed_greens:'Mesclun',carrots:'Carrot',bell_pepper:'Bell pepper',cherry_tomatoes:'Cherry tomato',tomatoes:'Tomato',mushrooms:'Agaricus bisporus',green_onion:'Scallion',garlic:'Garlic',ginger:'Ginger',cilantro:'Coriander',jalapeno:'Jalapeño',sweet_potato:'Sweet potato',potatoes:'Potato',brussels:'Brussels sprout',corn:'Sweet corn',chicken:'Chicken as food',chicken_breast:'Chicken as food',ground_beef:'Ground beef',ground_turkey:'Ground turkey',pork_chops:'Pork chop',bacon:'Bacon',sausage:'Italian sausage',salmon:'Salmon as food',shrimp:'Shrimp and prawn as food',cod:'Fish as food',steak:'Sirloin steak',tofu:'Tofu',black_beans:'Black turtle bean',chickpeas:'Chickpea',edamame:'Edamame',rotisserie:'Rotisserie chicken',tuna_salad:'Tuna salad',eggs:'Egg as food',milk:'Milk',yogurt:'Strained yogurt',vanilla_yogurt:'Yogurt',feta:'Feta',cheddar:'Cheddar cheese',parmesan:'Parmesan',heavy_cream:'Cream',cheese_strings:'String cheese',hard_boiled_eggs:'Boiled egg',pesto:'Pesto',olives:'Kalamata olive',pickles:'Pickled cucumber',cut_veggies:'Crudités',turkey_deli:'Turkey meat',ham_deli:'Ham',tortillas:'Tortilla',pita:'Pita',bagels:'Bagel',naan:'Naan',mustard:'Dijon mustard',sriracha:'Hot sauce',marinara:'Marinara sauce',tahini:'Tahini',miso:'Miso',orange_juice:'Orange juice',cold_brew:'Cold brew coffee',broth_chicken:'Broth',broth_veg:'Vegetable soup',cooked_rice:'Cooked rice',cooked_pasta:'Pasta',leftover_soup:'Chili con carne',meal_prep_grains:'Quinoa'};
  const clean = (n) => n.replace(/\(.*?\)|\/.*|\b(Fresh|Crisp|Ripe|Baby|Large|Classic|Smoked|Raw|Cooked|Plain|Salted)\b/g, '').trim().replace(/^(.)(.*)$/, (m, a, b) => a + b.toLowerCase());
  const want = [
    ...window.UMF_FOODS.map((f) => ({ item: f, key: 'f:' + f.id, title: O[f.id] || clean(f.name) }))
  ];
  const KEY = 'umf-photos-v1';
  let cache = {};
  try { cache = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* storage blocked */ }
  const apply = () => want.forEach((w) => { w.item.img = cache[w.title] || null; });
  apply();
  window.UMF_PHOTO_LIST = want;

  window.UMF_PHOTOS_READY = (async () => {
    const titles = [...new Set(want.map((w) => w.title))].filter((t) => !cache[t]);
    for (let i = 0; i < titles.length; i += 50) {
      const batch = titles.slice(i, i + 50);
      const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pilimit=50&pithumbsize=500&titles=' + encodeURIComponent(batch.join('|'));
      try {
        const q = (await (await fetch(url)).json()).query;
        const step = (list, t) => ((list || []).find((x) => x.from === t) || { to: t }).to;
        const pages = Object.values(q.pages);
        batch.forEach((t) => {
          const final = step(q.redirects, step(q.normalized, t));
          const page = pages.find((p) => p.title === final);
          // Skip drawings and diagrams: only photo file types.
          if (page && page.thumbnail && /\.jpe?g/i.test(page.thumbnail.source)) cache[t] = page.thumbnail.source;
        });
      } catch { /* offline: initials stay until next visit */ }
    }
    try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* storage blocked */ }
    apply();
  })();
})();
