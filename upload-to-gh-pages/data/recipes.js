(() => {
  'use strict';

  // 50 real, practical, chef-tested home recipes mapped directly to window.UMF_FOOD_MAP IDs.
  // Each recipe includes exact measurements, temperatures (°C / °F), equipment, allergens, and timed steps.
  const R = [
    // ================= BREAKFAST (1–10) =================
    {
      id: 'spinach-feta-eggs', title: 'Garlic Spinach, Feta & Jammy Egg Skillet', category: 'Breakfast',
      img: './assets/dish_spinach_eggs.jpg', prepMin: 3, cookMin: 8, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian', 'High-Protein'], allergens: ['Eggs', 'Dairy', 'Gluten'], equipment: ['stovetop', 'toaster'],
      fridgeIds: ['spinach', 'eggs', 'avocado', 'feta', 'sourdough'],
      ingredients: ['3 cups baby spinach', '4 large eggs', '½ ripe avocado, sliced', '60 g feta cheese, crumbled', '1½ tbsp olive oil', '2 cloves garlic, sliced', '¼ tsp salt, pepper, red pepper flakes', '2 slices sourdough toast'],
      steps: [
        { title: 'Toast garlic gently', text: 'Warm 1½ tbsp olive oil in a 10-inch skillet over medium-low heat. Add sliced garlic and stir 45–60 sec until fragrant and pale gold.', timerSec: 60 },
        { title: 'Wilt spinach', text: 'Add spinach in two handfuls with ¼ tsp salt. Toss 90 sec until bright green and collapsed, pushing leaves aside to make 4 pockets.', timerSec: 90 },
        { title: 'Steam the eggs', text: 'Crack eggs into the pockets, season with pepper, cover with a lid, and cook 3½–4 min until whites are set and yolks remain jammy.', timerSec: 210 },
        { title: 'Finish & serve', text: 'Top with crumbled feta, avocado slices, and chili flakes. Serve directly from the pan with toasted sourdough.', timerSec: 0 }
      ],
      chefNote: 'Covering the pan traps gentle steam so whites cook through without rubbery edges.'
    },
    {
      id: 'whipped-yogurt-berry', title: 'Honey-Whipped Greek Yogurt & Berry Bowl', category: 'Breakfast',
      img: './assets/dish_berry_bowl.jpg', prepMin: 5, cookMin: 0, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian', 'High-Protein'], allergens: ['Dairy', 'Tree Nuts'], equipment: [],
      fridgeIds: ['yogurt', 'strawberries', 'blueberries', 'raspberries'],
      ingredients: ['1½ cups plain Greek yogurt', '1 cup strawberries, halved', '½ cup blueberries', '1½ tbsp honey or maple syrup', '½ tsp vanilla extract + pinch flaky salt', '½ cup granola or toasted almonds'],
      steps: [
        { title: 'Whip yogurt', text: 'Whisk Greek yogurt, 1 tbsp honey, vanilla, and a tiny pinch of salt 30 sec until light, smooth, and glossy.', timerSec: 30 },
        { title: 'Macerate berries', text: 'Toss sliced strawberries with remaining ½ tbsp honey. Rest 2 min so softer berries release natural syrup.', timerSec: 120 },
        { title: 'Assemble', text: 'Swirl yogurt into two bowls, spoon berries and syrup into the grooves, and top with granola right before serving.', timerSec: 0 }
      ],
      chefNote: 'A tiny pinch of salt balances tart yogurt and makes it taste like café cheesecake.'
    },
    {
      id: 'mushroom-avo-toast', title: 'Crispy Garlic Mushroom & Avocado Sourdough', category: 'Breakfast',
      img: './assets/dish_mushroom_toast.jpg', prepMin: 4, cookMin: 9, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Gluten', 'Eggs', 'Dairy', 'Soy'], equipment: ['stovetop', 'toaster'],
      fridgeIds: ['mushrooms', 'avocado', 'eggs', 'sourdough', 'cilantro', 'butter'],
      ingredients: ['170 g sliced cremini mushrooms', '1 ripe avocado', '2 large eggs', '2 thick slices sourdough', '1 tbsp butter + ½ tbsp olive oil', '1 clove garlic, minced', '1 tsp soy sauce', 'Lemon juice, cilantro & flaky salt'],
      steps: [
        { title: 'Brown mushrooms dry', text: 'Heat ½ tbsp oil over medium-high heat. Spread mushrooms flat without salting yet; cook undisturbed 3–4 min until deeply browned.', timerSec: 210 },
        { title: 'Glaze in garlic butter', text: 'Add butter, garlic, and soy sauce. Toss 90 sec until shiny and savory. Transfer to a warm plate.', timerSec: 90 },
        { title: 'Fry eggs & toast bread', text: 'Toast sourdough until crisp. Fry eggs in the same pan 2½ min until edges turn lacy.', timerSec: 150 },
        { title: 'Layer & finish', text: 'Mash avocado onto toast with lemon and salt. Top with mushrooms, fried egg, cilantro, and flaky salt.', timerSec: 0 }
      ],
      chefNote: 'Salting mushrooms too early pulls out water and prevents deep caramelization.'
    },
    {
      id: 'berry-spinach-smoothie', title: 'Strawberry-Spinach Oat Smoothie', category: 'Breakfast',
      img: './assets/dish_berry_smoothie.jpg', prepMin: 3, cookMin: 1, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Dairy'], equipment: ['blender'],
      fridgeIds: ['strawberries', 'spinach', 'oatmilk', 'yogurt'],
      ingredients: ['1½ cups strawberries, hulled', '1 large handful baby spinach', '1 cup oat milk', '½ cup Greek yogurt', '¼ cup rolled oats', '1 cup ice + 1 tbsp honey'],
      steps: [
        { title: 'Blend greens first', text: 'Add oat milk and spinach to the blender. Blend 15 sec until completely smooth and green.', timerSec: 15 },
        { title: 'Add fruit & base', text: 'Add strawberries, yogurt, oats, honey, and ice.', timerSec: 0 },
        { title: 'Blend smooth', text: 'Blend on high 45 sec until thick and frothy. Taste and serve immediately.', timerSec: 45 }
      ],
      chefNote: 'Freeze soft strawberries flat on a tray first if you want a colder, thicker texture without extra ice.'
    },
    {
      id: 'bacon-cheddar-scramble', title: 'Crisp Bacon, Chive & Cheddar Folded Eggs', category: 'Breakfast',
      prepMin: 4, cookMin: 8, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Eggs', 'Dairy'], equipment: ['stovetop'],
      fridgeIds: ['bacon', 'eggs', 'cheddar', 'green_onion', 'butter'],
      ingredients: ['3 strips smoked bacon, chopped', '4 large eggs, whisked', '45 g sharp cheddar, grated', '2 green onions, thinly sliced', '1 tsp butter', 'Salt & black pepper'],
      steps: [
        { title: 'Render bacon', text: 'Cook chopped bacon in a cold skillet over medium heat 5 min until crisp. Drain on a towel, leaving 1 tsp fat.', timerSec: 300 },
        { title: 'Soft-scramble eggs', text: 'Lower heat to medium-low. Add butter and whisked eggs. Push gently with a spatula 2 min until large soft curds form.', timerSec: 120 },
        { title: 'Fold in cheese', text: 'Turn off heat, scatter cheddar, bacon, and green onions. Fold gently so residual heat melts the cheese.', timerSec: 0 }
      ],
      chefNote: 'Pull eggs off the heat while they still look slightly glossy—they finish setting on the warm plate.'
    },
    {
      id: 'savory-cottage-toast', title: 'Cottage Cheese, Tomato & Basil Toast', category: 'Breakfast',
      prepMin: 5, cookMin: 2, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian', 'High-Protein'], allergens: ['Dairy', 'Gluten'], equipment: ['toaster'],
      fridgeIds: ['cottage_cheese', 'cherry_tomatoes', 'basil', 'sourdough'],
      ingredients: ['1 cup cottage cheese', '1 cup cherry tomatoes, halved', '6 fresh basil leaves, torn', '2 slices sourdough toast', '1 tbsp olive oil', 'Flaky salt & cracked pepper'],
      steps: [
        { title: 'Toast bread', text: 'Toast sourdough slices until deeply golden and sturdy enough to hold toppings.', timerSec: 120 },
        { title: 'Spread & season', text: 'Spoon cottage cheese generously onto warm toast. Arrange halved tomatoes, tear basil over top, drizzle olive oil, and season with salt and pepper.', timerSec: 0 }
      ],
      chefNote: 'Add a drizzle of balsamic glaze or chili crisp for extra brightness.'
    },
    {
      id: 'breakfast-burrito', title: 'Skillet Egg, Black Bean & Salsa Burrito', category: 'Breakfast',
      prepMin: 4, cookMin: 8, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian', 'High-Protein'], allergens: ['Eggs', 'Dairy', 'Gluten'], equipment: ['stovetop'],
      fridgeIds: ['eggs', 'black_beans', 'cheddar', 'salsa', 'tortillas', 'avocado'],
      ingredients: ['4 eggs, whisked', '½ cup black beans, rinsed', '60 g cheddar, grated', '¼ cup salsa', '2 large flour tortillas', '½ avocado, sliced'],
      steps: [
        { title: 'Warm beans & scramble', text: 'Sauté black beans 1 min in a lightly oiled skillet over medium heat. Pour in eggs and scramble 2–3 min until just set.', timerSec: 150 },
        { title: 'Fill & toast wrap', text: 'Spoon eggs, cheese, salsa, and avocado down the center of each tortilla. Fold sides in, roll tightly, and toast seam-side down 1 min per side.', timerSec: 120 }
      ],
      chefNote: 'Wrap cooled burritos in foil and freeze for grab-and-go weekday breakfasts.'
    },
    {
      id: 'ricotta-pear-toast', title: 'Whipped Ricotta, Pear & Honey Toast', category: 'Breakfast',
      prepMin: 5, cookMin: 2, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Dairy', 'Gluten'], equipment: ['toaster'],
      fridgeIds: ['ricotta', 'pears', 'sourdough', 'lemons'],
      ingredients: ['¾ cup ricotta cheese', '1 ripe pear, thinly sliced', '2 slices sourdough', '1 tsp lemon zest', '1 tbsp honey', 'Pinch cinnamon & sea salt'],
      steps: [
        { title: 'Season ricotta', text: 'Stir ricotta with lemon zest and a pinch of salt until smooth and spreadable.', timerSec: 0 },
        { title: 'Assemble warm', text: 'Spread over warm toast, fan sliced pear on top, drizzle honey, and finish with a dusting of cinnamon.', timerSec: 0 }
      ],
      chefNote: 'Crisp apples or peaches work equally well when pears are out of season.'
    },
    {
      id: 'kale-sweet-potato-hash', title: 'Sweet Potato, Kale & Fried Egg Hash', category: 'Breakfast',
      prepMin: 6, cookMin: 16, servings: 2, difficulty: 'Medium',
      diet: ['Vegetarian'], allergens: ['Eggs'], equipment: ['stovetop'],
      fridgeIds: ['sweet_potato', 'kale', 'eggs', 'red_onion', 'garlic'],
      ingredients: ['1 large sweet potato, 1 cm cubes', '2 cups chopped kale', '½ red onion, diced', '2 cloves garlic, minced', '2 eggs', '1½ tbsp olive oil', '½ tsp smoked paprika, salt & pepper'],
      steps: [
        { title: 'Crisp sweet potato', text: 'Cook cubed sweet potato in oil over medium heat with salt and paprika 10 min, tossing occasionally, until tender and browned.', timerSec: 600 },
        { title: 'Add onion, garlic & kale', text: 'Stir in diced onion 3 min, then garlic and kale 2 min until wilted.', timerSec: 300 },
        { title: 'Top with eggs', text: 'Push hash aside, fry 2 eggs 2–3 min until edges crisp, and serve directly over the warm hash.', timerSec: 150 }
      ],
      chefNote: 'Cut sweet potato cubes small and uniform so they cook through quickly on the stovetop.'
    },
    {
      id: 'bagel-turkey-egg', title: 'Warm Turkey, Egg & Cream Cheese Bagel', category: 'Breakfast',
      prepMin: 3, cookMin: 6, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Gluten', 'Eggs', 'Dairy'], equipment: ['stovetop', 'toaster'],
      fridgeIds: ['bagels', 'turkey_deli', 'eggs', 'cream_cheese', 'arugula'],
      ingredients: ['2 bagels, halved', '4 slices deli turkey', '2 large eggs', '2 tbsp cream cheese', '1 handful arugula', '1 tsp butter & black pepper'],
      steps: [
        { title: 'Toast bagels', text: 'Toast bagels until lightly crisp; spread cream cheese on both halves while warm.', timerSec: 120 },
        { title: 'Cook eggs & warm turkey', text: 'In a skillet with butter, fry eggs 2½ min. Fold turkey beside them 30 sec just to warm through.', timerSec: 150 },
        { title: 'Stack & serve', text: 'Layer arugula, turkey, and egg inside each bagel. Season with black pepper and halve.', timerSec: 0 }
      ],
      chefNote: 'Arugula adds peppery crunch that cuts nicely through rich cream cheese.'
    },

    // ================= LUNCH & BOWLS (11–22) =================
    {
      id: 'chicken-broccoli-bowl', title: 'Charred Broccoli, Herb Chicken & Yogurt Bowl', category: 'Bowls',
      img: './assets/dish_broccoli_bowl.jpg', prepMin: 6, cookMin: 16, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Dairy'], equipment: ['oven', 'stovetop'], altEquipment: ['airfryer'],
      fridgeIds: ['broccoli', 'chicken', 'yogurt', 'cilantro', 'lemons', 'cooked_rice'],
      ingredients: ['1 large broccoli crown, florets', '2 boneless chicken thighs, sliced', '⅓ cup Greek yogurt', '2 tbsp chopped cilantro', '1½ tbsp olive oil + ½ tsp garlic powder', '2 cups cooked rice', 'Lemon wedge, salt & pepper'],
      steps: [
        { title: 'Preheat oven or air fryer', text: 'Preheat oven to 220°C (425°F) with sheet pan inside (or air fryer to 200°C / 390°F).', timerSec: 0 },
        { title: 'Roast broccoli', text: 'Toss dry florets with 1 tbsp oil, salt, and pepper. Roast 14–16 min (air fryer: 8 min) until edges char.', timerSec: 840 },
        { title: 'Sear chicken', text: 'Cook sliced chicken in ½ tbsp oil with garlic powder and salt 6–7 min until golden and 74°C (165°F) inside.', timerSec: 390 },
        { title: 'Whisk sauce & assemble', text: 'Mix yogurt, cilantro, lemon juice, 1 tbsp water, and pinch of salt. Serve over warmed rice with chicken and broccoli.', timerSec: 0 }
      ],
      chefNote: 'Peel and slice the broccoli stem into coins—it roasts sweet and tender alongside the florets.'
    },
    {
      id: 'med-chickpea-salad', title: 'Mediterranean Chickpea, Cucumber & Feta Bowl', category: 'Lunch',
      prepMin: 8, cookMin: 0, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Dairy'], equipment: [],
      fridgeIds: ['chickpeas', 'cucumber', 'cherry_tomatoes', 'feta', 'red_onion', 'olives', 'lemons', 'parsley'],
      ingredients: ['1½ cups cooked chickpeas', '½ English cucumber, diced', '1 cup cherry tomatoes, halved', '60 g feta, crumbled', '¼ red onion, thinly sliced', '¼ cup Kalamata olives', '2 tbsp olive oil + 1 tbsp lemon juice', '2 tbsp parsley, salt & oregano'],
      steps: [
        { title: 'Prep produce', text: 'Dice cucumber, halve tomatoes, slice red onion thin, and chop parsley.', timerSec: 0 },
        { title: 'Whisk dressing', text: 'Combine olive oil, lemon juice, ½ tsp dried oregano, ¼ tsp salt, and black pepper in a large bowl.', timerSec: 0 },
        { title: 'Toss & rest', text: 'Fold in chickpeas, veggies, olives, and feta. Let sit 5 min so flavors soak in.', timerSec: 300 }
      ],
      chefNote: 'Tastes even better the next day—keeps nicely in the fridge for 3 days as lunch prep.'
    },
    {
      id: 'turkey-pesto-pita', title: 'Turkey, Mozzarella & Pesto Toasted Pita', category: 'Lunch',
      prepMin: 4, cookMin: 5, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Gluten', 'Dairy', 'Tree Nuts'], equipment: ['stovetop'],
      fridgeIds: ['pita', 'turkey_deli', 'mozzarella', 'pesto', 'spinach', 'tomatoes'],
      ingredients: ['2 pita breads', '6 slices deli turkey', '60 g mozzarella, sliced', '2 tbsp basil pesto', '1 cup baby spinach', '4 slices tomato'],
      steps: [
        { title: 'Build pitas', text: 'Spread pesto inside or across pitas. Layer spinach, turkey, tomato slices, and mozzarella.', timerSec: 0 },
        { title: 'Toast crisp', text: 'Cook in a dry skillet over medium heat 2–3 min per side, pressing lightly, until golden and melted.', timerSec: 150 }
      ],
      chefNote: 'No stovetop? Toast open-faced in a toaster oven or air fryer at 190°C (375°F) for 4 min.'
    },
    {
      id: 'kimchi-fried-rice', title: '10-Minute Kimchi & Egg Fried Rice', category: 'Bowls',
      prepMin: 4, cookMin: 8, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Eggs', 'Soy', 'Gluten'], equipment: ['stovetop'],
      fridgeIds: ['cooked_rice', 'kimchi', 'eggs', 'green_onion', 'soy_sauce', 'butter'],
      ingredients: ['2 cups cold leftover cooked rice', '½ cup chopped kimchi + 2 tbsp juice', '2 large eggs', '2 green onions, sliced', '1 tbsp soy sauce + 1 tsp butter', '1 tbsp neutral oil'],
      steps: [
        { title: 'Fry kimchi', text: 'Heat oil over medium-high heat. Sauté chopped kimchi 2 min until fragrant and caramelized.', timerSec: 120 },
        { title: 'Sear cold rice', text: 'Add cold rice, breaking up clumps with a spatula. Stir-fry 3 min, then add kimchi juice, soy sauce, and butter for 1 min.', timerSec: 240 },
        { title: 'Top with eggs', text: 'Push rice aside, fry eggs 2 min, slide on top, and shower with green onions.', timerSec: 120 }
      ],
      chefNote: 'Day-old cold rice separates into bouncy grains instead of turning mushy.'
    },
    {
      id: 'tuna-cucumber-wraps', title: 'Crisp Tuna Salad, Pickle & Romaine Wraps', category: 'Lunch',
      prepMin: 5, cookMin: 0, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Gluten', 'Eggs'], equipment: [],
      fridgeIds: ['tuna_salad', 'romaine', 'cucumber', 'pickles', 'tortillas', 'mustard'],
      ingredients: ['1 cup prepared tuna salad', '2 flour tortillas', '2 romaine leaves, shredded', '½ cucumber, matchsticks', '2 dill pickles, diced', '1 tsp Dijon mustard'],
      steps: [
        { title: 'Boost crunch', text: 'Fold diced pickles and Dijon mustard into the tuna salad for bright acidity.', timerSec: 0 },
        { title: 'Wrap tightly', text: 'Layer romaine, cucumber, and tuna down each tortilla. Fold ends in, roll tightly, and slice diagonally.', timerSec: 0 }
      ],
      chefNote: 'Swap tortillas for sturdy whole romaine leaves for a crisp low-carb lunch.'
    },
    {
      id: 'hummus-veggie-box', title: 'Loaded Hummus, Feta & Crunch Plate', category: 'Lunch',
      prepMin: 6, cookMin: 0, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Dairy', 'Gluten'], equipment: [],
      fridgeIds: ['hummus', 'cut_veggies', 'carrots', 'bell_pepper', 'cucumber', 'feta', 'olives', 'pita'],
      ingredients: ['¾ cup classic hummus', '2 cups crunchy veggies (carrots, pepper, cucumber)', '40 g feta, crumbled', '¼ cup olives', '2 warm pitas, cut into wedges', '1 tbsp olive oil + paprika'],
      steps: [
        { title: 'Swoosh hummus', text: 'Spread hummus across a wide plate with the back of a spoon. Drizzle olive oil and sprinkle paprika.', timerSec: 0 },
        { title: 'Arrange dippers', text: 'Cluster crisp sliced veggies, olives, feta, and pita wedges around the bowl for effortless sharing.', timerSec: 0 }
      ],
      chefNote: 'One of the easiest ways to rescue half-bags of bell pepper, cucumber, and carrots.'
    },
    {
      id: 'rotisserie-caesar-wrap', title: 'Rotisserie Chicken, Romaine & Parm Wrap', category: 'Lunch',
      prepMin: 5, cookMin: 0, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Dairy', 'Gluten', 'Eggs'], equipment: [],
      fridgeIds: ['rotisserie', 'romaine', 'parmesan', 'yogurt', 'lemons', 'tortillas'],
      ingredients: ['1½ cups shredded rotisserie chicken', '2 cups chopped romaine', '3 tbsp grated Parmesan', '3 tbsp Greek yogurt + 1 tbsp mayo', '1 tbsp lemon juice + ½ tsp garlic powder', '2 large tortillas'],
      steps: [
        { title: 'Make quick dressing', text: 'Whisk yogurt, mayo, lemon juice, garlic powder, salt, and pepper until creamy.', timerSec: 0 },
        { title: 'Toss & roll', text: 'Toss chicken, romaine, and Parmesan in dressing. Roll tightly in tortillas and halve.', timerSec: 0 }
      ],
      chefNote: 'Adding Greek yogurt keeps the wrap tangy and light while using up an open tub.'
    },
    {
      id: 'quinoa-roasted-veg', title: 'Warm Quinoa, Tzatziki & Roasted Pepper Bowl', category: 'Bowls',
      prepMin: 5, cookMin: 18, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Dairy'], equipment: ['oven'], altEquipment: ['airfryer'],
      fridgeIds: ['meal_prep_grains', 'bell_pepper', 'zucchini', 'tzatziki', 'spinach', 'feta'],
      ingredients: ['2 cups cooked quinoa or farro', '1 bell pepper, chopped', '1 zucchini, half-moons', '⅓ cup tzatziki dip', '2 cups baby spinach', '40 g feta + 1 tbsp olive oil'],
      steps: [
        { title: 'Roast veggies', text: 'Toss pepper and zucchini with oil, salt, and pepper. Roast at 220°C (425°F) for 16–18 min (air fryer: 10 min at 200°C).', timerSec: 960 },
        { title: 'Assemble warm bowls', text: 'Place spinach under warm quinoa so it gently softens. Top with roasted veggies, feta, and a generous spoon of cool tzatziki.', timerSec: 0 }
      ],
      chefNote: 'Tzatziki doubles as an instant garlic-cucumber sauce—no extra dressing required.'
    },
    {
      id: 'caprese-sourdough-melt', title: 'Tomato, Basil & Mozzarella Sourdough Melt', category: 'Lunch',
      prepMin: 4, cookMin: 6, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Gluten', 'Dairy'], equipment: ['stovetop'],
      fridgeIds: ['sourdough', 'tomatoes', 'mozzarella', 'basil', 'butter'],
      ingredients: ['4 slices sourdough', '80 g mozzarella, sliced', '1 large tomato, sliced thick', '8 fresh basil leaves', '1½ tbsp butter', 'Pinch salt & black pepper'],
      steps: [
        { title: 'Build sandwiches', text: 'Butter outsides of bread. Layer mozzarella, salted tomato slices, basil, and more mozzarella inside.', timerSec: 0 },
        { title: 'Griddle low & slow', text: 'Cook in a skillet over medium-low heat 3 min per side until bread is deeply golden and cheese stretches.', timerSec: 180 }
      ],
      chefNote: 'Pat tomato slices dry with a paper towel so the bread stays crisp instead of soggy.'
    },
    {
      id: 'edamame-cucumber-bowl', title: 'Sesame Edamame, Carrot & Rice Bowl', category: 'Bowls',
      prepMin: 6, cookMin: 2, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Soy', 'Gluten'], equipment: [],
      fridgeIds: ['cooked_rice', 'edamame', 'cucumber', 'carrots', 'green_onion', 'soy_sauce', 'sriracha'],
      ingredients: ['2 cups cooked rice', '1 cup shelled edamame', '½ cucumber, diced', '1 carrot, grated', '2 green onions, sliced', '1½ tbsp soy sauce + 1 tsp sriracha + 1 tbsp mayo'],
      steps: [
        { title: 'Warm base', text: 'Warm rice and edamame briefly in a microwave or skillet until steaming hot.', timerSec: 90 },
        { title: 'Drizzle & top', text: 'Top with crisp cucumber, grated carrot, and green onions. Finish with soy sauce and spicy mayo.', timerSec: 0 }
      ],
      chefNote: 'Add a soft-boiled egg or pan-fried tofu if you want extra protein.'
    },
    {
      id: 'avocado-ham-quesadilla', title: 'Crispy Ham, Cheddar & Avocado Quesadilla', category: 'Lunch',
      prepMin: 4, cookMin: 5, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Gluten', 'Dairy'], equipment: ['stovetop'],
      fridgeIds: ['tortillas', 'ham_deli', 'cheddar', 'avocado', 'salsa', 'sour_cream'],
      ingredients: ['2 large flour tortillas', '4 slices honey ham, chopped', '75 g sharp cheddar, grated', '½ avocado, sliced', '¼ cup salsa + 2 tbsp sour cream'],
      steps: [
        { title: 'Assemble half-moons', text: 'Sprinkle half of each tortilla with cheese, ham, and avocado; fold over firmly.', timerSec: 0 },
        { title: 'Crisp both sides', text: 'Cook in a dry skillet over medium heat 2–2½ min per side until golden and melty. Slice into wedges and serve with salsa and sour cream.', timerSec: 150 }
      ],
      chefNote: 'Cheese acts as glue on both sides of the filling so nothing falls out while flipping.'
    },
    {
      id: 'greek-chicken-pita', title: 'Lemon Chicken, Tzatziki & Cucumber Pitas', category: 'Lunch',
      prepMin: 5, cookMin: 10, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Gluten', 'Dairy'], equipment: ['stovetop'],
      fridgeIds: ['chicken_breast', 'pita', 'tzatziki', 'cucumber', 'cherry_tomatoes', 'romaine'],
      ingredients: ['1 large chicken breast, thin strips', '2 pitas', '⅓ cup tzatziki', '½ cucumber, sliced', '½ cup cherry tomatoes', '1 cup shredded romaine', '1 tbsp olive oil, garlic powder & oregano'],
      steps: [
        { title: 'Sear seasoned chicken', text: 'Toss strips with oil, salt, garlic powder, and oregano. Sear over medium-high heat 6–7 min until golden and 74°C (165°F).', timerSec: 390 },
        { title: 'Warm pitas & stuff', text: 'Warm pitas 30 sec in the pan. Spread tzatziki inside and fill generously with chicken, lettuce, cucumber, and tomatoes.', timerSec: 30 }
      ],
      chefNote: 'Works just as well with sliced chicken thighs or leftover rotisserie chicken.'
    },

    // ================= DINNERS (23–40) =================
    {
      id: 'chicken-salsa-skillet', title: 'Crispy-Skillet Chicken Thighs in Roasted Salsa', category: 'Dinner',
      img: './assets/dish_chicken_salsa.jpg', prepMin: 5, cookMin: 18, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: [], equipment: ['stovetop'],
      fridgeIds: ['chicken', 'salsa', 'spinach', 'avocado', 'cilantro', 'limes'],
      ingredients: ['2 boneless chicken thighs (~340 g)', '¾ cup fire-roasted salsa', '2 cups baby spinach', '½ avocado, sliced', 'Fresh cilantro & 1 lime wedge', '1 tbsp olive oil, ½ tsp smoked paprika & garlic powder'],
      steps: [
        { title: 'Dry & season', text: 'Pat chicken thighs dry with paper towels. Rub with salt, pepper, paprika, and garlic powder.', timerSec: 0 },
        { title: 'Sear golden', text: 'Heat oil over medium-high heat. Sear undisturbed 5 min per side until deeply browned.', timerSec: 300 },
        { title: 'Simmer in salsa', text: 'Lower to medium. Pour in salsa and simmer uncovered 6–7 min until glossy and chicken hits 74°C (165°F).', timerSec: 360 },
        { title: 'Wilt greens & brighten', text: 'Off heat, fold in spinach 45 sec until wilted. Top with avocado, cilantro, and fresh lime.', timerSec: 45 }
      ],
      chefNote: 'Pressure cooker method: Sauté chicken, add salsa + ¼ cup water, High Pressure 8 min + 5 min natural release.'
    },
    {
      id: 'garlic-butter-salmon', title: 'Pan-Seared Garlic Lemon Salmon & Asparagus', category: 'Dinner',
      prepMin: 5, cookMin: 12, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Dairy'], equipment: ['stovetop'],
      fridgeIds: ['salmon', 'asparagus', 'butter', 'garlic', 'lemons', 'parsley'],
      ingredients: ['2 salmon fillets (300 g)', '1 bunch asparagus, woody ends snapped', '1½ tbsp butter + 1 tbsp olive oil', '2 cloves garlic, minced', '½ lemon, juiced + parsley', 'Salt & pepper'],
      steps: [
        { title: 'Crisp salmon', text: 'Pat salmon dry and season. Sear in hot oil 4 min undisturbed until golden crust forms.', timerSec: 240 },
        { title: 'Add asparagus & butter', text: 'Flip salmon. Add trimmed asparagus beside it, drop in butter and garlic, and spoon melted butter over salmon 3–4 min until fish flakes at 70°C (158°F).', timerSec: 210 },
        { title: 'Brighten & plate', text: 'Finish with fresh lemon juice and chopped parsley immediately.', timerSec: 0 }
      ],
      chefNote: 'Dry skin/flesh + hot shimmering oil prevents salmon from sticking to the pan.'
    },
    {
      id: 'sheet-pan-sausage-veg', title: 'Sheet-Pan Sausage, Peppers & Potatoes', category: 'Dinner',
      prepMin: 8, cookMin: 28, servings: 3, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: [], equipment: ['oven'],
      fridgeIds: ['sausage', 'bell_pepper', 'potatoes', 'red_onion', 'garlic', 'parsley'],
      ingredients: ['4 Italian sausages, sliced coins', '2 bell peppers, chopped', '450 g Yukon gold potatoes, 2 cm cubes', '1 red onion, wedges', '2 tbsp olive oil, 1 tsp Italian herbs, salt & pepper'],
      steps: [
        { title: 'Roast potatoes first', text: 'Preheat oven to 220°C (425°F). Toss potatoes with half the oil and salt; roast 12 min.', timerSec: 720 },
        { title: 'Add sausage & veggies', text: 'Toss sliced sausage, peppers, and onion onto the pan with remaining oil and herbs. Roast 15–16 min until caramelized.', timerSec: 960 },
        { title: 'Finish', text: 'Scatter fresh parsley and serve straight off the pan.', timerSec: 0 }
      ],
      chefNote: 'Starting potatoes 12 min early ensures everything finishes tender and golden together.'
    },
    {
      id: 'beef-taco-skillet', title: 'One-Pan Beef, Black Bean & Salsa Skillet', category: 'Dinner',
      prepMin: 5, cookMin: 15, servings: 3, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Dairy'], equipment: ['stovetop'],
      fridgeIds: ['ground_beef', 'black_beans', 'salsa', 'cheddar', 'corn', 'sour_cream', 'cilantro'],
      ingredients: ['454 g lean ground beef', '1 cup black beans, rinsed', '1 cup salsa', '½ cup corn kernels', '75 g cheddar, grated', '1 tsp cumin, 1 tsp chili powder, ½ tsp garlic powder', 'Sour cream & cilantro'],
      steps: [
        { title: 'Brown beef', text: 'Cook ground beef in a large skillet over medium-high heat 5–6 min, breaking up clumps until browned. Drain excess fat.', timerSec: 330 },
        { title: 'Simmer seasonings', text: 'Stir in spices, beans, salsa, and corn. Simmer 5 min until thick and bubbling.', timerSec: 300 },
        { title: 'Melt cheese', text: 'Scatter cheddar on top, cover 2 min until melted, and garnish with sour cream and cilantro.', timerSec: 120 }
      ],
      chefNote: 'Serve with tortilla chips for dipping or spoon over leftover cooked rice.'
    },
    {
      id: 'garlic-shrimp-pasta', title: 'Lemon-Garlic Shrimp & Spinach Pasta', category: 'Dinner',
      prepMin: 5, cookMin: 12, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Gluten', 'Dairy'], equipment: ['stovetop'],
      fridgeIds: ['shrimp', 'spinach', 'garlic', 'butter', 'lemons', 'parmesan', 'cooked_pasta'],
      ingredients: ['340 g raw peeled shrimp', '2 cups cooked pasta', '2 cups baby spinach', '2 tbsp butter + 1 tbsp olive oil', '3 cloves garlic, minced', '½ lemon, juiced + 3 tbsp Parmesan', 'Pinch chili flakes'],
      steps: [
        { title: 'Sear shrimp fast', text: 'Heat oil and butter over medium-high heat. Cook seasoned shrimp 90 sec per side until pink and curled.', timerSec: 180 },
        { title: 'Build glossy sauce', text: 'Add garlic and chili flakes 30 sec, then toss in pasta, 3 tbsp water, lemon juice, and spinach until wilted.', timerSec: 90 },
        { title: 'Finish off heat', text: 'Stir in Parmesan so the sauce coats every strand evenly.', timerSec: 0 }
      ],
      chefNote: 'Pull shrimp off early—overcooking by even 2 minutes makes them tough.'
    },
    {
      id: 'crispy-tofu-stir-fry', title: 'Crispy Garlic-Ginger Tofu & Veggie Stir-Fry', category: 'Dinner',
      prepMin: 8, cookMin: 14, servings: 2, difficulty: 'Medium',
      diet: ['Vegetarian'], allergens: ['Soy', 'Gluten'], equipment: ['stovetop'],
      fridgeIds: ['tofu', 'broccoli', 'bell_pepper', 'carrots', 'garlic', 'ginger', 'soy_sauce', 'green_onion', 'cooked_rice'],
      ingredients: ['454 g extra-firm tofu, pressed & cubed', '2 cups broccoli florets', '1 bell pepper + 1 carrot, sliced', '2 cloves garlic + 1 tbsp grated ginger', '3 tbsp soy sauce + 1 tbsp honey + 1 tsp cornstarch', '2 tbsp oil & green onions'],
      steps: [
        { title: 'Crisp tofu', text: 'Pan-fry dry tofu cubes in 1½ tbsp oil over medium-high heat 6–7 min, turning until golden on multiple sides. Remove.', timerSec: 390 },
        { title: 'Stir-fry veggies', text: 'Cook broccoli, carrot, and pepper in remaining oil 4 min until crisp-tender.', timerSec: 240 },
        { title: 'Glaze everything', text: 'Add garlic and ginger 30 sec. Whisk soy sauce, honey, cornstarch, and ¼ cup water; pour in with tofu and toss 90 sec until glossy.', timerSec: 90 }
      ],
      chefNote: 'Pressing tofu 10 min in a towel before frying removes water so edges get crisp.'
    },
    {
      id: 'creamy-pesto-chicken', title: 'One-Pan Creamy Pesto Chicken & Cherry Tomatoes', category: 'Dinner',
      prepMin: 4, cookMin: 16, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Dairy', 'Tree Nuts'], equipment: ['stovetop'],
      fridgeIds: ['chicken_breast', 'pesto', 'cherry_tomatoes', 'heavy_cream', 'spinach', 'parmesan'],
      ingredients: ['2 chicken breasts, halved thin', '3 tbsp basil pesto', '1 cup cherry tomatoes', '⅓ cup whipping cream', '2 cups spinach', '3 tbsp Parmesan + 1 tbsp olive oil'],
      steps: [
        { title: 'Brown cutlets', text: 'Season chicken with salt and pepper. Sear in hot oil 4 min per side until golden and 74°C (165°F).', timerSec: 240 },
        { title: 'Burst tomatoes & sauce', text: 'Add tomatoes 2 min until skins pop. Stir in pesto, cream, and spinach; simmer 2 min until velvety.', timerSec: 240 },
        { title: 'Finish', text: 'Scatter Parmesan and spoon sauce generously over the chicken.', timerSec: 0 }
      ],
      chefNote: 'Swap cream for ½ cup broth + 2 tbsp cream cheese for a lighter tang.'
    },
    {
      id: 'turkey-lettuce-cups', title: 'Ginger-Garlic Ground Turkey Lettuce Cups', category: 'Dinner',
      prepMin: 5, cookMin: 10, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Soy', 'Gluten'], equipment: ['stovetop'],
      fridgeIds: ['ground_turkey', 'romaine', 'carrots', 'green_onion', 'garlic', 'ginger', 'soy_sauce', 'sriracha'],
      ingredients: ['454 g ground turkey', '1 head romaine (whole leaves)', '1 carrot, finely diced', '2 cloves garlic + 1 tbsp ginger', '2½ tbsp soy sauce + 1 tsp sriracha + 1 tsp honey', '3 green onions, sliced'],
      steps: [
        { title: 'Brown turkey', text: 'Cook ground turkey over medium-high heat 5–6 min until no longer pink.', timerSec: 330 },
        { title: 'Glaze & crunch', text: 'Add carrot, garlic, and ginger 2 min. Pour in soy sauce, sriracha, and honey; simmer 2 min until sticky.', timerSec: 240 },
        { title: 'Scoop into cups', text: 'Spoon hot filling into crisp chilled romaine leaves and top with green onions.', timerSec: 0 }
      ],
      chefNote: 'Water chestnuts or finely chopped mushrooms add extra juicy crunch.'
    },
    {
      id: 'pork-chops-apple', title: 'Skillet Garlic Pork Chops & Crisp Apple-Cabbage Slaw', category: 'Dinner',
      prepMin: 6, cookMin: 12, servings: 2, difficulty: 'Medium',
      diet: ['High-Protein'], allergens: ['Dairy'], equipment: ['stovetop'],
      fridgeIds: ['pork_chops', 'apples', 'cabbage', 'butter', 'garlic', 'mustard', 'lemons'],
      ingredients: ['2 boneless pork chops', '1 crisp apple, julienned', '2 cups finely shredded cabbage', '1 tbsp butter + 1 tbsp olive oil', '2 cloves garlic, smashed', '1 tbsp Dijon mustard + 1 tbsp lemon juice'],
      steps: [
        { title: 'Make quick slaw', text: 'Toss shredded cabbage and apple with Dijon, lemon juice, 1 tbsp oil, salt, and pepper. Set aside to soften slightly.', timerSec: 0 },
        { title: 'Sear & baste chops', text: 'Pat chops dry, season well. Sear in hot oil 4 min per side until golden; add butter and garlic for the last 60 sec to baste until 63°C (145°F).', timerSec: 240 },
        { title: 'Rest & serve', text: 'Rest pork 4 min before slicing alongside the bright apple slaw.', timerSec: 240 }
      ],
      chefNote: 'Resting pork lets juices redistribute so every slice stays tender.'
    },
    {
      id: 'steak-brussels', title: 'Butter-Basted Sirloin & Crispy Brussels Sprouts', category: 'Dinner',
      prepMin: 6, cookMin: 18, servings: 2, difficulty: 'Medium',
      diet: ['High-Protein'], allergens: ['Dairy'], equipment: ['oven', 'stovetop'], altEquipment: ['airfryer'],
      fridgeIds: ['steak', 'brussels', 'butter', 'garlic', 'lemons'],
      ingredients: ['300 g sirloin steak', '340 g Brussels sprouts, halved', '2 tbsp butter + 1½ tbsp olive oil', '2 cloves garlic, smashed', 'Salt, coarse pepper & lemon squeeze'],
      steps: [
        { title: 'Roast sprouts', text: 'Toss halved sprouts with 1 tbsp oil and salt. Roast cut-side down at 220°C (425°F) for 16 min (air fryer: 10 min at 200°C).', timerSec: 960 },
        { title: 'Sear steak', text: 'Pat steak bone-dry, season generously. Sear in hot oil 2½–3 min per side; add butter and garlic, spooning foaming butter over steak 60 sec.', timerSec: 180 },
        { title: 'Rest & slice', text: 'Rest steak 5 min, slice thinly against the grain, and serve with crispy lemony sprouts.', timerSec: 300 }
      ],
      chefNote: 'Always slice steak against the muscle fibers for maximum tenderness.'
    },
    {
      id: 'sausage-marinara-pasta', title: 'Italian Sausage, Kale & Marinara Pasta', category: 'Dinner',
      prepMin: 5, cookMin: 14, servings: 3, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Gluten', 'Dairy'], equipment: ['stovetop'],
      fridgeIds: ['sausage', 'marinara', 'kale', 'cooked_pasta', 'parmesan', 'garlic'],
      ingredients: ['2 Italian sausages, casings removed', '1½ cups marinara sauce', '2 cups chopped kale', '2 cups cooked pasta', '2 cloves garlic + ¼ cup Parmesan'],
      steps: [
        { title: 'Brown sausage', text: 'Crumble sausage into a skillet over medium-high heat; cook 5–6 min until deeply browned.', timerSec: 330 },
        { title: 'Simmer sauce & greens', text: 'Add garlic 30 sec, then pour in marinara and kale. Simmer 4 min until kale softens.', timerSec: 270 },
        { title: 'Toss pasta', text: 'Fold in cooked pasta and ¼ cup water until hot and glossy. Top with Parmesan.', timerSec: 90 }
      ],
      chefNote: 'Even stems of Tuscan kale become tender if finely sliced and simmered in sauce.'
    },
    {
      id: 'miso-cod-broccoli', title: 'Miso-Glazed White Fish & Steamed Broccoli', category: 'Dinner',
      prepMin: 5, cookMin: 12, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Soy', 'Gluten'], equipment: ['oven'], altEquipment: ['airfryer'],
      fridgeIds: ['cod', 'miso', 'broccoli', 'soy_sauce', 'ginger', 'green_onion', 'cooked_rice'],
      ingredients: ['2 white fish fillets (cod or tilapia)', '2 tbsp white miso paste', '1 tbsp soy sauce + 1 tbsp honey + 1 tsp grated ginger', '2 cups broccoli florets', '2 cups cooked rice & green onions'],
      steps: [
        { title: 'Mix miso glaze', text: 'Whisk miso, soy sauce, honey, ginger, and 1 tbsp warm water until smooth.', timerSec: 0 },
        { title: 'Bake fish & veg', text: 'Spread glaze over fillets on a lined tray beside oiled broccoli. Bake at 215°C (420°F) for 11–12 min until fish flakes effortlessly.', timerSec: 690 },
        { title: 'Serve hot', text: 'Plate over warm rice with sliced green onions.', timerSec: 0 }
      ],
      chefNote: 'Miso caramelizes fast—if browning too quickly, tent loosely with foil for the last 2 minutes.'
    },
    {
      id: 'sheet-pan-cauli-chickpeas', title: 'Smoky Roasted Cauliflower, Chickpeas & Tahini', category: 'Dinner',
      prepMin: 6, cookMin: 24, servings: 3, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: [], equipment: ['oven'], altEquipment: ['airfryer'],
      fridgeIds: ['cauliflower', 'chickpeas', 'tahini', 'lemons', 'parsley', 'garlic'],
      ingredients: ['1 head cauliflower, bite florets', '1½ cups cooked chickpeas, patted dry', '2 tbsp olive oil, 1 tsp cumin, 1 tsp smoked paprika', '3 tbsp tahini + 2 tbsp lemon juice + 1 clove garlic', 'Chopped parsley'],
      steps: [
        { title: 'Roast golden', text: 'Toss cauliflower and dry chickpeas with oil, cumin, paprika, and salt. Roast at 220°C (425°F) for 22–24 min until crisp.', timerSec: 1380 },
        { title: 'Whisk tahini drizzle', text: 'Stir tahini, lemon juice, grated garlic, and 3 tbsp cold water until pale and pourable.', timerSec: 0 },
        { title: 'Plate & shower herbs', text: 'Drizzle sauce over hot roasted tray and top with fresh parsley.', timerSec: 0 }
      ],
      chefNote: 'Tahini thickens first when water hits it—keep whisking and it turns silky white.'
    },
    {
      id: 'tempeh-peanut-bowl', title: 'Crispy Tempeh, Cabbage & Carrot Rice Bowl', category: 'Dinner',
      prepMin: 6, cookMin: 12, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Soy', 'Gluten'], equipment: ['stovetop'],
      fridgeIds: ['tempeh', 'cabbage', 'carrots', 'soy_sauce', 'lime', 'cilantro', 'cooked_rice', 'sriracha'],
      ingredients: ['227 g tempeh, thinly sliced', '2 cups shredded cabbage', '1 carrot, julienned', '2 tbsp soy sauce + 1 tbsp honey + 1 tsp sriracha', '2 cups cooked rice & cilantro'],
      steps: [
        { title: 'Sear tempeh', text: 'Brown tempeh slices in 1½ tbsp oil over medium heat 3 min per side until nutty and golden.', timerSec: 180 },
        { title: 'Glaze & toss', text: 'Pour in soy sauce, honey, and sriracha for 60 sec until sticky. Serve over rice with crunchy cabbage, carrot, and cilantro.', timerSec: 60 }
      ],
      chefNote: 'Steaming tempeh 3 minutes before browning removes any natural bitterness.'
    },
    {
      id: 'potato-zucchini-frittata', title: 'Yukon Potato, Zucchini & Cheddar Frittata', category: 'Dinner',
      prepMin: 7, cookMin: 18, servings: 3, difficulty: 'Medium',
      diet: ['Vegetarian', 'High-Protein'], allergens: ['Eggs', 'Dairy'], equipment: ['stovetop', 'oven'],
      fridgeIds: ['potatoes', 'zucchini', 'eggs', 'cheddar', 'red_onion', 'parsley'],
      ingredients: ['2 small Yukon potatoes, thin slices', '1 zucchini, thin rounds', '6 large eggs, whisked', '60 g cheddar, grated', '½ red onion, sliced', '1½ tbsp olive oil, salt & pepper'],
      steps: [
        { title: 'Sauté veg base', text: 'Cook potatoes and onion in oil in an oven-safe skillet 8 min until tender. Add zucchini 3 min.', timerSec: 660 },
        { title: 'Pour & bake', text: 'Pour whisked eggs and half the cheese over veggies. Cook 2 min on stove, top with remaining cheese, and bake at 190°C (375°F) 8–10 min until puffed and set.', timerSec: 540 }
      ],
      chefNote: 'Slice cold leftovers the next day for effortless protein-packed snacks.'
    },
    {
      id: 'green-bean-chicken', title: 'Garlic Green Bean & Chicken Skillet', category: 'Dinner',
      prepMin: 5, cookMin: 14, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Soy', 'Gluten'], equipment: ['stovetop'],
      fridgeIds: ['chicken_breast', 'green_beans', 'garlic', 'soy_sauce', 'ginger', 'cooked_rice'],
      ingredients: ['1 large chicken breast, sliced', '340 g green beans, trimmed', '2 cloves garlic + 1 tsp ginger', '2 tbsp soy sauce + 1 tsp honey + 1 tsp cornstarch', '1½ tbsp oil & cooked rice'],
      steps: [
        { title: 'Blister green beans', text: 'Stir-fry green beans in hot oil 4 min until bright green with blistered spots.', timerSec: 240 },
        { title: 'Cook chicken & sauce', text: 'Add sliced chicken 5–6 min until golden and 74°C (165°F). Toss in garlic, ginger, soy-honey glaze, and 2 tbsp water 90 sec until thick.', timerSec: 390 }
      ],
      chefNote: 'Keeping the pan hot gives restaurant-style snappy green beans.'
    },
    {
      id: 'corn-bell-pepper-quesadilla', title: 'Charred Corn, Pepper & Black Bean Quesadillas', category: 'Dinner',
      prepMin: 5, cookMin: 8, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Gluten', 'Dairy'], equipment: ['stovetop'],
      fridgeIds: ['corn', 'bell_pepper', 'black_beans', 'cheddar', 'tortillas', 'salsa', 'avocado'],
      ingredients: ['1 cup corn kernels', '1 bell pepper, diced', '½ cup black beans', '90 g cheddar, grated', '2 large tortillas', 'Salsa & avocado'],
      steps: [
        { title: 'Char veggies', text: 'Sauté diced pepper and corn in a dry or lightly oiled skillet 4 min until edges char lightly.', timerSec: 240 },
        { title: 'Melt & crisp', text: 'Fill tortillas with cheese, veggies, and beans. Crisp 2 min per side until golden; serve with salsa and avocado.', timerSec: 120 }
      ],
      chefNote: 'Works beautifully with leftover roasted vegetables too.'
    },
    {
      id: 'chicken-naan-flatbread', title: 'Garlic Naan Pesto & Mozzarella Flatbread', category: 'Dinner',
      prepMin: 4, cookMin: 10, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Gluten', 'Dairy', 'Tree Nuts'], equipment: ['oven'], altEquipment: ['airfryer'],
      fridgeIds: ['naan', 'rotisserie', 'pesto', 'mozzarella', 'arugula', 'cherry_tomatoes'],
      ingredients: ['2 garlic naan breads', '3 tbsp basil pesto', '1 cup shredded rotisserie chicken', '80 g mozzarella, shredded', '½ cup halved cherry tomatoes', '1 handful arugula'],
      steps: [
        { title: 'Top flatbreads', text: 'Spread pesto on naan. Scatter chicken, mozzarella, and cherry tomatoes evenly.', timerSec: 0 },
        { title: 'Bake crisp', text: 'Bake at 220°C (425°F) 9–10 min (air fryer: 6 min at 195°C) until bubbly. Top with fresh arugula right before slicing.', timerSec: 540 }
      ],
      chefNote: 'Faster than delivery and uses open pesto, cheese, and greens in one shot.'
    },

    // ================= SOUPS & STEWS (41–45) =================
    {
      id: 'chicken-carrot-soup', title: '20-Minute Rotisserie Chicken & Veggie Soup', category: 'Soup',
      prepMin: 6, cookMin: 15, servings: 3, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: [], equipment: ['stovetop'],
      fridgeIds: ['rotisserie', 'broth_chicken', 'carrots', 'celery', 'red_onion', 'garlic', 'parsley'],
      ingredients: ['1½ cups shredded rotisserie chicken', '900 mL chicken broth', '2 carrots + 2 celery stalks, sliced', '½ onion, diced', '2 cloves garlic, minced', '1 tbsp olive oil, thyme, salt & parsley'],
      steps: [
        { title: 'Soften aromatics', text: 'Sauté onion, carrot, and celery in olive oil 5 min over medium heat. Add garlic 30 sec.', timerSec: 330 },
        { title: 'Simmer broth', text: 'Pour in broth and thyme. Simmer 10 min until carrots are tender.', timerSec: 600 },
        { title: 'Add chicken', text: 'Fold in shredded chicken 2 min to heat through; garnish with fresh parsley.', timerSec: 120 }
      ],
      chefNote: 'Stir in cooked pasta or leftover rice right in the bowls so they never get soggy.'
    },
    {
      id: 'creamy-broccoli-soup', title: 'Velvet Broccoli & Sharp Cheddar Soup', category: 'Soup',
      prepMin: 6, cookMin: 18, servings: 3, difficulty: 'Medium',
      diet: ['Vegetarian'], allergens: ['Dairy'], equipment: ['stovetop', 'blender'],
      fridgeIds: ['broccoli', 'cheddar', 'broth_veg', 'milk', 'butter', 'carrots', 'garlic'],
      ingredients: ['1 large broccoli crown, chopped', '1 carrot, diced', '2 tbsp butter + 2 tbsp flour', '500 mL vegetable broth + 1 cup milk', '120 g sharp cheddar, grated', '2 cloves garlic'],
      steps: [
        { title: 'Make quick roux', text: 'Melt butter over medium heat, sauté garlic 30 sec, whisk in flour 60 sec until pale gold.', timerSec: 90 },
        { title: 'Simmer veggies', text: 'Gradually whisk in broth and milk. Add broccoli and carrot; simmer 14 min until very tender.', timerSec: 840 },
        { title: 'Blend & melt cheese', text: 'Blend half the soup smooth (or all of it). Off heat, stir in cheddar until silky.', timerSec: 60 }
      ],
      chefNote: 'Always melt cheddar OFF the boil so the soup stays velvety instead of grainy.'
    },
    {
      id: 'mushroom-soup', title: 'Earthy Garlic Mushroom & Herb Soup', category: 'Soup',
      prepMin: 6, cookMin: 18, servings: 2, difficulty: 'Medium',
      diet: ['Vegetarian'], allergens: ['Dairy'], equipment: ['stovetop'],
      fridgeIds: ['mushrooms', 'broth_veg', 'butter', 'garlic', 'red_onion', 'heavy_cream', 'parsley'],
      ingredients: ['227 g sliced cremini mushrooms', '½ onion, diced', '2 tbsp butter', '500 mL veg broth', '⅓ cup whipping cream', '2 cloves garlic & parsley'],
      steps: [
        { title: 'Brown mushrooms', text: 'Cook mushrooms and onion in butter 7 min until deeply golden and fragrant.', timerSec: 420 },
        { title: 'Simmer broth', text: 'Add garlic 30 sec, then broth. Simmer 10 min.', timerSec: 600 },
        { title: 'Swirl cream', text: 'Lower heat, swirl in cream 1 min, season generously with pepper, and top with parsley.', timerSec: 60 }
      ],
      chefNote: 'Toast thick sourdough rubbed with raw garlic for dipping.'
    },
    {
      id: 'tomato-bean-stew', title: 'Tuscan White-Bean, Kale & Marinara Stew', category: 'Soup',
      prepMin: 5, cookMin: 14, servings: 3, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Dairy'], equipment: ['stovetop'],
      fridgeIds: ['marinara', 'broth_veg', 'kale', 'chickpeas', 'garlic', 'parmesan'],
      ingredients: ['1½ cups marinara sauce', '500 mL veg broth', '1½ cups chickpeas', '2 cups chopped kale', '2 cloves garlic + Parmesan'],
      steps: [
        { title: 'Build broth', text: 'Warm garlic in 1 tsp oil 30 sec. Stir in marinara, broth, and chickpeas; bring to a simmer.', timerSec: 180 },
        { title: 'Simmer kale', text: 'Add chopped kale and simmer 8–10 min until tender. Ladle into bowls with shaved Parmesan.', timerSec: 540 }
      ],
      chefNote: 'Squeeze a wedge of lemon over each bowl right before eating to wake up the tomato base.'
    },
    {
      id: 'spicy-leftover-upgrade', title: 'Loaded Leftover Chili / Soup Upgrade Bowl', category: 'Soup',
      prepMin: 3, cookMin: 6, servings: 2, difficulty: 'Easy',
      diet: ['High-Protein'], allergens: ['Dairy'], equipment: ['stovetop'],
      fridgeIds: ['leftover_soup', 'cheddar', 'sour_cream', 'avocado', 'green_onion'],
      ingredients: ['2 cups leftover chili or soup', '45 g cheddar, grated', '2 tbsp sour cream', '½ avocado, diced', '2 green onions, sliced'],
      steps: [
        { title: 'Reheat safely', text: 'Bring leftover soup or chili to a steady simmer over medium heat until steaming hot at 74°C (165°F) throughout.', timerSec: 360 },
        { title: 'Top fresh', text: 'Finish with cold cheddar, sour cream, diced avocado, and crisp green onions so leftovers feel brand new.', timerSec: 0 }
      ],
      chefNote: 'Adding fresh crunchy toppings turns day-3 leftovers into a crave-worthy meal.'
    },

    // ================= SNACKS & QUICK BITES (46–50) =================
    {
      id: 'apple-cheddar-plate', title: 'Crisp Apple, Sharp Cheddar & Almond Board', category: 'Snack',
      prepMin: 4, cookMin: 0, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Dairy', 'Tree Nuts'], equipment: [],
      fridgeIds: ['apples', 'cheddar', 'grapes', 'cheese_strings'],
      ingredients: ['1 crisp apple, sliced', '60 g sharp cheddar, cubed', '1 cup seedless grapes', 'Optional: honey drizzle'],
      steps: [
        { title: 'Slice & chill', text: 'Slice apple, cube cheddar, and rinse grapes. Arrange on a plate and serve crisp.', timerSec: 0 }
      ],
      chefNote: 'Quick squeeze of lemon keeps sliced apples bright white if packing for later.'
    },
    {
      id: 'guac-veggie-dip', title: '5-Minute Smashed Avocado & Crunch Bowl', category: 'Snack',
      prepMin: 5, cookMin: 0, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: [], equipment: [],
      fridgeIds: ['avocado', 'limes', 'cilantro', 'cherry_tomatoes', 'jalapeno', 'cut_veggies'],
      ingredients: ['2 ripe avocados', '1 lime, juiced', '2 tbsp chopped cilantro', '½ cup diced cherry tomatoes', 'Pinch salt + veggie sticks or chips'],
      steps: [
        { title: 'Mash & brighten', text: 'Smash avocados with lime juice and salt until chunky-smooth.', timerSec: 0 },
        { title: 'Fold in fresh bits', text: 'Stir in tomatoes, cilantro, and optional finely diced jalapeño. Serve with crunchy carrots or chips.', timerSec: 0 }
      ],
      chefNote: 'Lime juice slows browning if you save leftovers tightly covered with plastic touching the surface.'
    },
    {
      id: 'deviled-egg-snack', title: 'Dijon-Yogurt Light Deviled Eggs', category: 'Snack',
      prepMin: 6, cookMin: 0, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian', 'High-Protein'], allergens: ['Eggs', 'Dairy'], equipment: [],
      fridgeIds: ['hard_boiled_eggs', 'yogurt', 'mustard', 'green_onion'],
      ingredients: ['4 peeled hard-boiled eggs', '2 tbsp Greek yogurt', '1 tsp Dijon mustard', 'Salt, paprika & sliced green onion'],
      steps: [
        { title: 'Halve & mash yolks', text: 'Halve eggs lengthwise, scoop yolks into a bowl, and mash with yogurt, Dijon, and salt.', timerSec: 0 },
        { title: 'Fill & dust', text: 'Spoon filling back into egg whites and dust with paprika and green onions.', timerSec: 0 }
      ],
      chefNote: 'Replacing mayo with Greek yogurt keeps them creamy and protein-rich.'
    },
    {
      id: 'mango-lime-parfait', title: 'Chilled Mango, Vanilla Yogurt & Kiwi Cup', category: 'Snack',
      prepMin: 4, cookMin: 0, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: ['Dairy'], equipment: [],
      fridgeIds: ['mango', 'kiwis', 'vanilla_yogurt', 'limes'],
      ingredients: ['1 cup vanilla yogurt', '1 ripe mango, cubed', '2 kiwis, peeled & diced', 'Lime zest squeeze'],
      steps: [
        { title: 'Layer tropical fruit', text: 'Alternate spoonfuls of chilled yogurt, mango, and kiwi in two glasses. Finish with fresh lime zest.', timerSec: 0 }
      ],
      chefNote: 'Eat kiwi right after layering—fresh kiwi enzymes soften dairy if left sitting for hours.'
    },
    {
      id: 'pineapple-ginger-cooler', title: 'Pineapple, Orange & Ginger Smoothie', category: 'Snack',
      prepMin: 3, cookMin: 1, servings: 2, difficulty: 'Easy',
      diet: ['Vegetarian'], allergens: [], equipment: ['blender'],
      fridgeIds: ['pineapple', 'orange_juice', 'ginger', 'spinach'],
      ingredients: ['1½ cups cut pineapple', '1 cup orange juice', '½ tsp grated fresh ginger', '1 small handful spinach (optional)', '1 cup ice'],
      steps: [
        { title: 'Blend bright', text: 'Add orange juice, ginger, optional spinach, pineapple, and ice to blender. Blend 45 sec until frothy.', timerSec: 45 }
      ],
      chefNote: 'Freeze extra pineapple cubes so you always have sweet smoothie starters ready.'
    }
  ];

  // Normalize one typo safely: 'lime' -> 'limes' in tempeh-peanut-bowl if present
  R.forEach((r) => {
    r.fridgeIds = r.fridgeIds.map((id) => (id === 'lime' ? 'limes' : id));
  });

  window.UMF_RECIPES = R;
})();

window.UMF_SUBS = {"spinach": "kale or arugula", "eggs": "firm tofu, crumbled, for scrambles", "feta": "goat cheese", "sourdough": "any sturdy bread", "yogurt": "skyr or plant yogurt", "strawberries": "frozen berries", "blueberries": "frozen berries", "raspberries": "frozen berries", "mushrooms": "zucchini", "cilantro": "parsley", "butter": "olive oil", "oatmilk": "any milk", "bacon": "smoked tempeh", "cheddar": "Monterey Jack", "green_onion": "chives", "cherry_tomatoes": "chopped tomatoes", "basil": "parsley", "black_beans": "chickpeas", "salsa": "diced tomatoes with lime", "ricotta": "cottage cheese", "lemons": "limes", "limes": "lemons", "sweet_potato": "butternut squash", "kale": "spinach", "red_onion": "shallot", "arugula": "baby spinach", "broccoli": "cauliflower", "cooked_rice": "cooked quinoa", "chickpeas": "white beans", "parsley": "cilantro", "mozzarella": "provolone", "parmesan": "pecorino", "tzatziki": "plain yogurt with cucumber", "sour_cream": "plain Greek yogurt", "sriracha": "chili flakes", "bell_pepper": "zucchini", "zucchini": "bell pepper", "heavy_cream": "evaporated milk", "ground_beef": "ground turkey, cooked to 74°C (165°F)", "shrimp": "firm tofu", "salmon": "cod", "cod": "another firm white fish", "tahini": "sunflower seed butter", "broth_chicken": "vegetable broth", "milk": "unsweetened plant milk"};
