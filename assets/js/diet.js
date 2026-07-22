document.addEventListener('DOMContentLoaded', () => {
  const dietContent = document.getElementById('diet-dynamic-content');
  if (!dietContent) return;

  const profile = JSON.parse(localStorage.getItem('fitlife_profile') || '{}');
  const userGoal = profile.goal || 'Lose Weight';

  let currentDietType = 'normal';
  let currentDay = new Date().getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat

  // Meal Database
  const dietDatabase = {
    'Gain Weight': {
      normal: {
        1: {
          b: { title: 'Peanut Butter Banana Oats', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 650, pro: 25, img: 'assets/images/diet/gain_d1_b.jpg', proc: 'Cook oats in whole milk. Stir in peanut butter and top with sliced banana.' },
          l: { title: 'Chicken & Sweet Potato Bowl', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 850, pro: 55, img: 'assets/images/diet/gain_d1_l.jpg', proc: 'Large portion of grilled chicken with diced sweet potatoes and avocado.' },
          s: { title: 'Mass Gainer Shake', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 500, pro: 35, img: 'assets/images/diet/gain_d1_s.jpg', proc: 'Milk, oats, peanut butter, and protein powder blended until smooth.' },
          d: { title: 'Salmon & Quinoa Feast', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 750, pro: 45, img: 'assets/images/diet/gain_d1_d.jpg', proc: 'Double portion of salmon baked with olive oil, served over quinoa.' }
        },
        2: {
          b: { title: 'Omelette with Avocado Toast', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 600, pro: 30, img: 'assets/images/diet/gain_d2_b.jpg', proc: '4 eggs omelette with cheese, 2 slices of thick toast and avocado.' },
          l: { title: 'Turkey Meatballs & Pasta', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 800, pro: 50, img: 'assets/images/diet/gain_d2_l.jpg', proc: 'Whole wheat pasta with heavy turkey meatballs and marinara.' },
          s: { title: 'Trail Mix & Greek Yogurt', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 450, pro: 20, img: 'assets/images/diet/gain_d2_s.jpg', proc: 'Full fat Greek yogurt topped with a generous handful of trail mix.' },
          d: { title: 'Beef Stir Fry with Rice', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 750, pro: 45, img: 'assets/images/diet/gain_d2_d.jpg', proc: 'Steak slices stir fried with broccoli, served over a large bowl of rice.' }
        },
        3: {
          b: { title: 'High Protein Smoothie Bowl', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 600, pro: 35, img: 'assets/images/diet/gain_d3_b.jpg', proc: 'Blend whole milk, protein powder, banana, and peanut butter.' },
          l: { title: 'Tuna Salad Sandwich', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 750, pro: 40, img: 'assets/images/diet/gain_d3_l.jpg', proc: '2 large sandwiches with tuna, mayo, and veggies.' },
          s: { title: 'Almonds and Protein Bar', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 400, pro: 25, img: 'assets/images/diet/gain_d3_s.jpg', proc: 'A handful of almonds and your favorite high-calorie protein bar.' },
          d: { title: 'Grilled Chicken & Rice Casserole', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 800, pro: 50, img: 'assets/images/diet/gain_d3_d.jpg', proc: 'Baked chicken and rice casserole with cheese and broccoli.' }
        },
        4: {
          b: { title: 'Egg & Cheese Bagel', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 620, pro: 28, img: 'assets/images/diet/gain_d1_b.jpg', proc: 'Whole wheat bagel with 3 scrambled eggs and cheddar cheese.' },
          l: { title: 'Steak & Potato Bowl', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 820, pro: 52, img: 'assets/images/diet/gain_d2_d.jpg', proc: 'Grilled sirloin steak served with roasted potato wedges.' },
          s: { title: 'Cottage Cheese & Honey', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 380, pro: 24, img: 'assets/images/diet/gain_d2_s.jpg', proc: 'Full-fat cottage cheese drizzled with raw honey and walnuts.' },
          d: { title: 'Double Chicken Curry & Rice', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 850, pro: 54, img: 'assets/images/diet/gain_d3_d.jpg', proc: 'Rich chicken curry served over steamed basmati rice.' }
        },
        5: {
          b: { title: 'Nut Butter Toast & Protein Shake', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 680, pro: 36, img: 'assets/images/diet/gain_d2_b.jpg', proc: '2 thick slices of sourdough with almond butter and whey shake.' },
          l: { title: 'Shrimp & Quinoa Bowl', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 780, pro: 48, img: 'assets/images/diet/gain_d1_l.jpg', proc: 'Garlic butter sauteed shrimp served over fluffy quinoa.' },
          s: { title: 'Boiled Eggs & Fruit', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 420, pro: 22, img: 'assets/images/diet/gain_d3_s.jpg', proc: '3 hard boiled eggs served with an apple and peanut butter.' },
          d: { title: 'Baked Salmon & Sweet Potato', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 810, pro: 46, img: 'assets/images/diet/gain_d1_d.jpg', proc: 'Pan-seared salmon fillet with roasted sweet potato mash.' }
        },
        6: {
          b: { title: 'Full English Protein Breakfast', time: '8:00 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 750, pro: 42, img: 'assets/images/diet/gain_d2_b.jpg', proc: 'Eggs, turkey bacon, baked beans, and whole wheat toast.' },
          l: { title: 'Turkey Burger with Sweet Potato Fries', time: '1:30 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 860, pro: 50, img: 'assets/images/diet/gain_d2_l.jpg', proc: 'Thick grilled turkey patty in a brioche bun with fries.' },
          s: { title: 'Greek Yogurt & Granola', time: '5:30 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 460, pro: 26, img: 'assets/images/diet/gain_d2_s.jpg', proc: 'Greek yogurt loaded with honey, chia seeds, and granola.' },
          d: { title: 'Grilled Steak & Asparagus', time: '8:30 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 820, pro: 55, img: 'assets/images/diet/gain_sun_norm_d.jpg', proc: 'Juicy grilled ribeye steak served with buttered asparagus.' }
        },
        0: {
          b: { title: 'Sunday Protein Pancakes', time: '8:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 700, pro: 40, img: 'assets/images/diet/gain_sun_norm_b.jpg', proc: 'Stack of 4 protein pancakes with maple syrup and berries.' },
          l: { title: 'Mega Burrito Bowl', time: '1:30 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 900, pro: 45, img: 'assets/images/diet/gain_sun_norm_l.jpg', proc: 'Rice, beans, double chicken, guac, and cheese.' },
          d: { title: 'Steak and Potatoes', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 850, pro: 55, img: 'assets/images/diet/gain_sun_norm_d.jpg', proc: 'Large ribeye steak with mashed potatoes and asparagus.' }
        }
      },
      home: {
        1: {
          b: { title: 'Paratha with Butter', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 600, pro: 22, img: 'assets/images/diet/gain_h1_b.png', proc: 'A delicious Aloo Paratha with a melting dollop of butter.' },
          l: { title: 'Heavy Thali (Rice, Dal, Paneer)', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 800, pro: 30, img: 'assets/images/diet/gain_h1_l.png', proc: 'A traditional Indian Thali featuring rice, dal, paneer curry, and salad.' },
          s: { title: 'Peanut Butter Banana Slices', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 450, pro: 15, img: 'assets/images/diet/gain_h1_s.png', proc: 'Banana slices topped with creamy peanut butter and chia seeds.' },
          d: { title: 'Paneer Butter Masala & Roti', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 750, pro: 35, img: 'assets/images/diet/gain_h1_d.png', proc: 'Rich paneer curry served with 3 buttered whole wheat rotis.' }
        },
        2: {
          b: { title: 'Moong Dal Chela with Cheese', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 550, pro: 25, img: 'assets/images/diet/gain_h2_b.png', proc: 'High-protein lentil savory pancakes stuffed with paneer and cheese.' },
          l: { title: 'Chole Bhature / Rice', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 850, pro: 28, img: 'assets/images/diet/gain_h2_l.png', proc: 'Spicy chickpea curry served with jeera rice or hot bhaturas.' },
          s: { title: 'Roasted Makhana & Almonds', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 400, pro: 18, img: 'assets/images/diet/gain_h2_s.png', proc: 'Fox nuts roasted in ghee with almonds and mild spices.' },
          d: { title: 'Egg Curry & Boiled Rice', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 780, pro: 40, img: 'assets/images/diet/gain_h2_d.png', proc: 'Hard-boiled egg curry cooked in onion-tomato gravy with rice.' }
        },
        3: {
          b: { title: 'Paneer Bhurji with Toast', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 580, pro: 32, img: 'assets/images/diet/gain_h3_b.png', proc: 'Scrambled cottage cheese with onions, tomatoes, and whole wheat toast.' },
          l: { title: 'Rajma Chawal with Ghee', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 820, pro: 26, img: 'assets/images/diet/gain_h3_l.png', proc: 'Classic kidney bean curry over fragrant steamed basmati rice.' },
          s: { title: 'Banana Milkshake with Nuts', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 480, pro: 20, img: 'assets/images/diet/gain_h3_s.png', proc: 'Thick banana shake enriched with almonds, cashew, and honey.' },
          d: { title: 'Soya Chunk Curry & Chapati', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 760, pro: 45, img: 'assets/images/diet/gain_h3_d.png', proc: 'Ultra high-protein soya chunks cooked in home gravy with chapati.' }
        },
        4: {
          b: { title: 'Stuffed Gobhi Paratha', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 580, pro: 20, img: 'assets/images/diet/gain_h1_b.png', proc: 'Grated cauliflower parathas served with curd and homemade butter.' },
          l: { title: 'Dal Makhani & Jeera Rice', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 840, pro: 28, img: 'assets/images/diet/gain_h1_l.png', proc: 'Creamy black lentils served with basmati rice.' },
          s: { title: 'Besan Ladoo & Whole Milk', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 420, pro: 16, img: 'assets/images/diet/gain_h2_s.png', proc: 'Nutritious gram flour sweet with a warm glass of milk.' },
          d: { title: 'Paneer Pulao & Raita', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 740, pro: 34, img: 'assets/images/diet/gain_h1_d.png', proc: 'Aromatic basmati rice cooked with paneer cubes and spices.' }
        },
        5: {
          b: { title: 'Poha with Peanuts & Boiled Eggs', time: '7:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 560, pro: 26, img: 'assets/images/diet/gain_h2_b.png', proc: 'Flattened rice cooked with roasted peanuts, served with 2 eggs.' },
          l: { title: 'Chicken Biryani / Veg Biryani', time: '1:00 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 880, pro: 45, img: 'assets/images/diet/gain_h2_l.png', proc: 'Layered spiced rice cooked with chicken or paneer.' },
          s: { title: 'Dry Fruit Laddu', time: '5:00 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 390, pro: 15, img: 'assets/images/diet/gain_h3_s.png', proc: 'Dates, figs, almonds, and cashew energy balls.' },
          d: { title: 'Kadhi Pakoda & Rice', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 760, pro: 25, img: 'assets/images/diet/gain_h2_d.png', proc: 'Yogurt curry with fritters served with steamed rice.' }
        },
        6: {
          b: { title: 'Upma with Cashews & Curd', time: '8:00 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 540, pro: 22, img: 'assets/images/diet/gain_h3_b.png', proc: 'Semolina dish loaded with vegetables, cashews, and fresh curd.' },
          l: { title: 'Mix Veg Curry & Butter Naan', time: '1:30 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 820, pro: 28, img: 'assets/images/diet/gain_h3_l.png', proc: 'Rich mixed vegetable gravy served with warm naan.' },
          s: { title: 'Sattu Protein Drink', time: '5:30 PM', icon: 'sunset', bg: '#fff5eb', fg: '#ea580c', cals: 360, pro: 24, img: 'assets/images/diet/gain_h1_s.png', proc: 'Traditional roasted chickpea flour drink mixed with cold water.' },
          d: { title: 'Chicken Curry & Rotis', time: '8:30 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 790, pro: 48, img: 'assets/images/diet/gain_h3_d.png', proc: 'Home-style chicken curry served with 3 soft rotis.' }
        },
        0: {
          b: { title: 'Puri Bhaji Special', time: '8:30 AM', icon: 'sun', bg: '#fff5eb', fg: '#f97316', cals: 650, pro: 18, img: 'assets/images/diet/gain_sun_home_b.png', proc: 'Crispy fried puris with spiced potato curry.' },
          l: { title: 'Special Shahi Paneer Thali', time: '1:30 PM', icon: 'sun-dim', bg: '#f5f3ff', fg: '#7c3aed', cals: 850, pro: 35, img: 'assets/images/diet/gain_sun_home_l.png', proc: 'Rich cottage cheese curry, jeera rice, dal, and kheer.' },
          d: { title: 'Khichdi with Ghee & Papad', time: '8:00 PM', icon: 'moon', bg: '#f5f3ff', fg: '#6d28d9', cals: 600, pro: 22, img: 'assets/images/diet/gain_sun_home_d.png', proc: 'Comforting rice and lentil porridge topped with generous ghee.' }
        }
      }
    },
    'Lose Weight': {
      normal: {
        1: {
          b: { title: 'Avocado Egg Toast', time: '7:30 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 350, pro: 18, img: 'assets/images/diet/gain_d2_b.jpg', proc: '1 slice whole grain toast, half avocado, 2 poached eggs.' },
          l: { title: 'Grilled Chicken Salad', time: '1:00 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 420, pro: 40, img: 'assets/images/diet/gain_d1_l.jpg', proc: 'Mixed greens, cucumber, tomatoes, 150g grilled chicken, olive oil.' },
          s: { title: 'Apple & Almonds', time: '4:30 PM', icon: 'sunset', bg: '#ecfdf5', fg: '#059669', cals: 180, pro: 5, img: 'assets/images/diet/gain_d3_s.jpg', proc: '1 medium apple and 10 raw almonds.' },
          d: { title: 'Baked White Fish & Broccoli', time: '7:30 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 380, pro: 38, img: 'assets/images/diet/gain_d1_d.jpg', proc: 'White fish fillet baked with lemon and steamed broccoli.' }
        },
        2: {
          b: { title: 'Berry Protein Oatmeal', time: '7:30 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 320, pro: 22, img: 'assets/images/diet/gain_d1_b.jpg', proc: 'Oats cooked in water, mixed with 1 scoop protein powder & berries.' },
          l: { title: 'Turkey & Spinach Wrap', time: '1:00 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 400, pro: 35, img: 'assets/images/diet/gain_d3_l.jpg', proc: 'Whole wheat wrap stuffed with sliced turkey breast and baby spinach.' },
          s: { title: 'Greek Yogurt & Chia', time: '4:30 PM', icon: 'sunset', bg: '#ecfdf5', fg: '#059669', cals: 160, pro: 18, img: 'assets/images/diet/gain_d2_s.jpg', proc: 'Low fat plain Greek yogurt with 1 tsp chia seeds.' },
          d: { title: 'Tofu Veggie Stir Fry', time: '7:30 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 360, pro: 28, img: 'assets/images/diet/gain_d2_d.jpg', proc: 'Cubed firm tofu stir-fried with bell peppers and green beans.' }
        },
        3: {
          b: { title: 'Greek Yogurt Parfait', time: '7:30 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 300, pro: 24, img: 'assets/images/diet/gain_d3_b.jpg', proc: 'Layered Greek yogurt, raspberries, and a drizzle of honey.' },
          l: { title: 'Salmon Quinoa Salad', time: '1:00 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 450, pro: 38, img: 'assets/images/diet/gain_d1_d.jpg', proc: 'Grilled salmon over 1/2 cup quinoa and mixed salad greens.' },
          s: { title: 'Carrot Sticks & Hummus', time: '4:30 PM', icon: 'sunset', bg: '#ecfdf5', fg: '#059669', cals: 150, pro: 6, img: 'assets/images/diet/gain_h1_s.png', proc: 'Fresh carrot sticks served with 2 tbsp hummus.' },
          d: { title: 'Lean Beef & Zucchini Noodles', time: '7:30 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 390, pro: 42, img: 'assets/images/diet/gain_d2_d.jpg', proc: 'Lean ground beef cooked in marinara sauce over spiralized zucchini.' }
        },
        4: {
          b: { title: 'Scrambled Eggs & Veggies', time: '7:30 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 310, pro: 22, img: 'assets/images/diet/gain_d2_b.jpg', proc: '3 egg whites + 1 whole egg scrambled with spinach and mushrooms.' },
          l: { title: 'Chicken Breast & Asparagus', time: '1:00 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 410, pro: 44, img: 'assets/images/diet/gain_d1_l.jpg', proc: 'Seasoned grilled chicken breast served with steamed asparagus.' },
          s: { title: 'Handful of Walnuts', time: '4:30 PM', icon: 'sunset', bg: '#ecfdf5', fg: '#059669', cals: 170, pro: 4, img: 'assets/images/diet/gain_h2_s.png', proc: '12 raw walnut halves for healthy omega-3 fats.' },
          d: { title: 'Cod Fish & Green Beans', time: '7:30 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 350, pro: 36, img: 'assets/images/diet/gain_d1_d.jpg', proc: 'Pan-seared cod fillet served with garlic sautéed green beans.' }
        },
        5: {
          b: { title: 'Green Protein Smoothie', time: '7:30 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 290, pro: 25, img: 'assets/images/diet/gain_d3_b.jpg', proc: 'Spinach, protein powder, cucumber, almond milk blended.' },
          l: { title: 'Tuna Salad Lettuce Wraps', time: '1:00 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 370, pro: 38, img: 'assets/images/diet/gain_d3_l.jpg', proc: 'Canned tuna mixed with mustard wrapped in romaine lettuce leaves.' },
          s: { title: 'Boiled Egg Whites', time: '4:30 PM', icon: 'sunset', bg: '#ecfdf5', fg: '#059669', cals: 120, pro: 16, img: 'assets/images/diet/gain_d3_s.jpg', proc: '4 hard-boiled egg whites with salt and black pepper.' },
          d: { title: 'Turkey Chili Bowl', time: '7:30 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 400, pro: 40, img: 'assets/images/diet/gain_d2_l.jpg', proc: 'Lean ground turkey chili with tomatoes and kidney beans.' }
        },
        6: {
          b: { title: 'Cottage Cheese & Berries', time: '8:00 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 310, pro: 26, img: 'assets/images/diet/gain_d2_s.jpg', proc: 'Low fat cottage cheese with fresh blueberries.' },
          l: { title: 'Grilled Shrimp Bowl', time: '1:30 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 430, pro: 42, img: 'assets/images/diet/gain_d1_l.jpg', proc: 'Seasoned grilled shrimp over brown rice and mixed green salad.' },
          s: { title: 'Rice Cake with Peanut Butter', time: '5:00 PM', icon: 'sunset', bg: '#ecfdf5', fg: '#059669', cals: 160, pro: 6, img: 'assets/images/diet/gain_h1_s.png', proc: '1 whole grain rice cake topped with 1 tbsp natural peanut butter.' },
          d: { title: 'Grilled Chicken & Broccoli', time: '8:00 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 380, pro: 45, img: 'assets/images/diet/gain_d3_d.jpg', proc: 'Herb marinated chicken breast grilled with steamed broccoli.' }
        },
        0: {
          b: { title: 'Sunday Light Protein Pancakes', time: '8:30 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 340, pro: 25, img: 'assets/images/diet/gain_sun_norm_b.jpg', proc: '2 oat & egg white protein pancakes with sugar-free syrup.' },
          l: { title: 'Lean Chicken Bowl', time: '1:30 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 420, pro: 40, img: 'assets/images/diet/gain_sun_norm_l.jpg', proc: 'Skinless chicken breast with cucumber salsa and salad.' },
          d: { title: 'Seared Salmon & Greens', time: '8:00 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 410, pro: 38, img: 'assets/images/diet/gain_sun_norm_d.jpg', proc: 'Seared salmon fillet served over wilted spinach.' }
        }
      },
      home: {
        1: {
          b: { title: 'Besan Chela (Gram Flour Pancake)', time: '7:30 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 280, pro: 14, img: 'assets/images/diet/gain_h2_b.png', proc: '2 savory gram flour pancakes with onions, coriander, and green chillies.' },
          l: { title: 'Dal, Cucumber Salad & 1 Roti', time: '1:00 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 380, pro: 18, img: 'assets/images/diet/gain_h1_l.png', proc: '1 bowl yellow dal, fresh cucumber salad, and 1 whole wheat roti.' },
          s: { title: 'Roasted Chana', time: '4:30 PM', icon: 'sunset', bg: '#ecfdf5', fg: '#059669', cals: 150, pro: 8, img: 'assets/images/diet/gain_h2_s.png', proc: '1 small bowl of dry roasted salted chickpeas.' },
          d: { title: 'Paneer Tikka & Green Salad', time: '7:30 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 360, pro: 24, img: 'assets/images/diet/gain_h1_d.png', proc: 'Grilled low-fat paneer cubes marinated in yogurt and spices.' }
        },
        2: {
          b: { title: 'Sprouted Moong Salad', time: '7:30 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 250, pro: 16, img: 'assets/images/diet/gain_h2_b.png', proc: 'Boiled green moong sprouts tossed with lemon juice, salt, and tomatoes.' },
          l: { title: 'Rajma Salad & Brown Rice', time: '1:00 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 400, pro: 18, img: 'assets/images/diet/gain_h3_l.png', proc: 'Kidney beans cooked with minimal oil served over 1/2 cup brown rice.' },
          s: { title: 'Clear Vegetable Soup', time: '4:30 PM', icon: 'sunset', bg: '#ecfdf5', fg: '#059669', cals: 90, pro: 3, img: 'assets/images/diet/gain_h1_s.png', proc: 'Warm bowl of clear soup loaded with cabbage, carrots, and beans.' },
          d: { title: 'Soya Chunk Bhurji & Salad', time: '7:30 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 340, pro: 35, img: 'assets/images/diet/gain_h3_d.png', proc: 'Soya granules sautéed with onions, tomatoes, and Indian spices.' }
        },
        3: {
          b: { title: 'Vegetable Upma', time: '7:30 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 270, pro: 10, img: 'assets/images/diet/gain_h3_b.png', proc: 'Semolina cooked with mustard seeds, curry leaves, and green peas.' },
          l: { title: 'Chicken Curry (Low Oil) & 1 Roti', time: '1:00 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 410, pro: 38, img: 'assets/images/diet/gain_h3_d.png', proc: 'Skinless chicken cooked in light onion gravy with 1 chapati.' },
          s: { title: 'Buttermilk (Chaas) & Cucumber', time: '4:30 PM', icon: 'sunset', bg: '#ecfdf5', fg: '#059669', cals: 80, pro: 4, img: 'assets/images/diet/gain_h1_s.png', proc: 'Chilled spiced buttermilk with 1 sliced cucumber.' },
          d: { title: 'Lauki (Bottle Gourd) Curry & Dal', time: '7:30 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 320, pro: 16, img: 'assets/images/diet/gain_h1_l.png', proc: 'Light bottle gourd vegetable cooked with yellow moong dal.' }
        },
        4: {
          b: { title: 'Oats Chela', time: '7:30 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 260, pro: 12, img: 'assets/images/diet/gain_h2_b.png', proc: 'Powdered oats pancake cooked with coriander and green chillies.' },
          l: { title: 'Chole & Mix Veg Salad', time: '1:00 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 390, pro: 16, img: 'assets/images/diet/gain_h2_l.png', proc: 'Boiled chickpea salad with onions, tomatoes, and lemon dressing.' },
          s: { title: 'Green Tea & Roasted Makhana', time: '4:30 PM', icon: 'sunset', bg: '#ecfdf5', fg: '#059669', cals: 110, pro: 4, img: 'assets/images/diet/gain_h2_s.png', proc: 'Hot green tea served with 1 cup dry-roasted fox nuts.' },
          d: { title: 'Egg Bhurji (3 Egg Whites) & 1 Roti', time: '7:30 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 330, pro: 26, img: 'assets/images/diet/gain_h2_d.png', proc: 'Scrambled egg whites cooked with spices and served with 1 roti.' }
        },
        5: {
          b: { title: 'Poha with Lemon', time: '7:30 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 280, pro: 8, img: 'assets/images/diet/gain_h2_b.png', proc: 'Light flattened rice cooked with turmeric, onions, and lemon.' },
          l: { title: 'Palak Paneer (Low Oil) & Salad', time: '1:00 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 380, pro: 22, img: 'assets/images/diet/gain_h1_l.png', proc: 'Fresh spinach puree cooked with paneer cubes and salad.' },
          s: { title: 'Boiled Chana Chat', time: '4:30 PM', icon: 'sunset', bg: '#ecfdf5', fg: '#059669', cals: 140, pro: 7, img: 'assets/images/diet/gain_h2_s.png', proc: 'Boiled black chana seasoned with chaat masala and lemon.' },
          d: { title: 'Fish Curry (Light) & 1 Roti', time: '7:30 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 350, pro: 32, img: 'assets/images/diet/gain_h3_d.png', proc: 'Light Bengali style fish curry cooked with mustard and tomato.' }
        },
        6: {
          b: { title: 'Idli with Sambhar', time: '8:00 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 270, pro: 10, img: 'assets/images/diet/gain_h3_b.png', proc: '2 steamed rice & lentil cakes served with lentil vegetable sambhar.' },
          l: { title: 'Mix Vegetable Khichdi', time: '1:30 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 360, pro: 15, img: 'assets/images/diet/gain_h1_l.png', proc: 'Comforting Moong dal and rice khichdi loaded with vegetables.' },
          s: { title: 'Coconut Water & Almonds', time: '5:00 PM', icon: 'sunset', bg: '#ecfdf5', fg: '#059669', cals: 130, pro: 4, img: 'assets/images/diet/gain_h1_s.png', proc: '1 fresh coconut water drink with 8 raw almonds.' },
          d: { title: 'Grilled Tofu & Steamed Veggies', time: '8:00 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 330, pro: 26, img: 'assets/images/diet/gain_h3_d.png', proc: 'Lightly pan-fried tofu slices served with steamed broccoli & beans.' }
        },
        0: {
          b: { title: 'Paneer Stuffed Chela', time: '8:30 AM', icon: 'sun', bg: '#ecfdf5', fg: '#10b981', cals: 320, pro: 18, img: 'assets/images/diet/gain_sun_home_b.png', proc: 'Besan pancake stuffed with grated paneer and herbs.' },
          l: { title: 'Light Veg Thali', time: '1:30 PM', icon: 'sun-dim', bg: '#f0fdf4', fg: '#16a34a', cals: 400, pro: 18, img: 'assets/images/diet/gain_sun_home_l.png', proc: '1 roti, 1 bowl dal, cucumber salad, and green vegetable.' },
          d: { title: 'Moong Dal Soup & Salad', time: '8:00 PM', icon: 'moon', bg: '#f0fdf4', fg: '#15803d', cals: 280, pro: 16, img: 'assets/images/diet/gain_sun_home_d.png', proc: 'Thick warm yellow moong dal soup served with fresh green salad.' }
        }
      }
    }
  };

  // Fallback to Lose Weight if goal key not in db
  const activeGoalDb = dietDatabase[userGoal] || dietDatabase['Lose Weight'];

  function renderDietPlan() {
    const dayPlan = (activeGoalDb[currentDietType] && activeGoalDb[currentDietType][currentDay]) ||
      (activeGoalDb['normal'] && activeGoalDb['normal'][1]);

    if (!dayPlan) {
      dietContent.innerHTML = '<p class="text-muted text-center">Diet plan unavailable.</p>';
      return;
    }

    const renderCard = (mealType, mealData) => {
      if (!mealData) return '';
      const completedKey = `fitlife_diet_${currentDietType}_${currentDay}_${mealType}`;
      const isCompleted = localStorage.getItem(completedKey) === 'true';

      return `
        <div class="meal-card" style="background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem; box-shadow: 0 2px 4px rgba(0,0,0,0.02); transition: all 0.2s; opacity: ${isCompleted ? '0.65' : '1'};">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 0.75rem;">
             <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div style="width: 40px; height: 40px; border-radius: 50%; background: ${mealData.bg}; display: flex; align-items: center; justify-content: center;">
                   <i data-lucide="${mealData.icon}" style="width: 20px; height: 20px; color: ${mealData.fg};"></i>
                </div>
                <div>
                   <h3 style="margin: 0; color: var(--ink); font-size: 1.1rem; font-weight: 700;">${mealType}</h3>
                   <div style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">${mealData.time}</div>
                </div>
             </div>
             <div style="display: flex; gap: 0.5rem; font-size: 0.75rem; font-weight: 600; align-items: center;">
                <div style="color: #ea580c; background: #fff5eb; padding: 0.25rem 0.5rem; border-radius: 6px; display: flex; align-items: center; gap: 0.25rem;"><i data-lucide="flame" style="width:12px; height:12px;"></i> ${mealData.cals} kcal</div>
                <div style="color: #16a34a; background: #f0fdf4; padding: 0.25rem 0.5rem; border-radius: 6px; display: flex; align-items: center; gap: 0.25rem;"><i data-lucide="dumbbell" style="width:12px; height:12px;"></i> ${mealData.pro}g</div>
                <input type="checkbox" ${isCompleted ? 'checked disabled' : ''} onchange="window.toggleMealComplete('${currentDietType}', ${currentDay}, '${mealType}', this)" style="width: 18px; height: 18px; ${isCompleted ? 'cursor: not-allowed;' : 'cursor: pointer;'} accent-color: var(--primary); margin-left: 0.5rem;" title="${isCompleted ? 'Completed ✓' : 'Mark Eaten'}" />
             </div>
          </div>
          
          <div style="display: flex; gap: 1rem; align-items: flex-start;">
            <img src="${mealData.img}" style="width: 80px; height: 80px; border-radius: 12px; object-fit: cover; box-shadow: 0 4px 6px rgba(0,0,0,0.05);" alt="${mealData.title}" onerror="this.src='https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=150'" />
            <div>
              <h4 style="margin: 0 0 0.35rem 0; color: var(--ink); font-size: 1rem; font-weight: 700;">${mealData.title}</h4>
              <p class="text-muted" style="margin: 0; font-size: 0.85rem; line-height: 1.4;">${mealData.proc}</p>
            </div>
          </div>
        </div>
      `;
    };

    if (currentDay === 0) {
      // Sunday layout
      dietContent.innerHTML = `
        <div style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce3 100%); border-radius: 16px; padding: 1.5rem 2rem; display: flex; align-items: center; gap: 1.5rem; margin-bottom: 2rem; box-shadow: 0 4px 6px rgba(0,0,0,0.02); border: 1px solid rgba(22, 163, 74, 0.1);">
          <div style="width: 48px; height: 48px; border-radius: 50%; background: var(--surface); border: 2px solid white; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; box-shadow: 0 2px 4px rgba(0,0,0,0.05); flex-shrink: 0;">☀️</div>
          <div>
            <h2 style="margin: 0 0 0.25rem 0; color: var(--ink); font-weight: 800; font-size: 1.5rem;">Sunday Special</h2>
            <div style="color: #16a34a; font-weight: 700; font-size: 0.9rem;">Enjoy your recovery day! Healthy Treat Day</div>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem;">
          ${renderCard('Breakfast', dayPlan.b)}
          ${renderCard('Lunch', dayPlan.l)}
          ${renderCard('Dinner', dayPlan.d)}
        </div>
      `;
    } else {
      // Standard 4-meal layout
      dietContent.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 1.5rem;">
          ${renderCard('Breakfast', dayPlan.b)}
          ${renderCard('Lunch', dayPlan.l)}
          ${renderCard('Snacks', dayPlan.s)}
          ${renderCard('Dinner', dayPlan.d)}
        </div>
      `;
    }

    if (window.lucide) window.lucide.createIcons();
  }

  // Toggle meal complete function
  window.toggleMealComplete = function(type, day, mealType, checkbox) {
    const key = `fitlife_diet_${type}_${day}_${mealType}`;
    localStorage.setItem(key, checkbox.checked ? 'true' : 'false');

    // Also sync fitlife_completed_meals map
    const completedMap = JSON.parse(localStorage.getItem('fitlife_completed_meals') || '{}');
    const dictKey = `${type}_${day}_${mealType}`;
    if (checkbox.checked) {
      completedMap[dictKey] = true;
      checkbox.disabled = true;
      checkbox.style.cursor = 'not-allowed';
    } else {
      delete completedMap[dictKey];
    }
    localStorage.setItem('fitlife_completed_meals', JSON.stringify(completedMap));

    renderDietPlan();

    if (typeof window.updateDashboardStats === 'function') {
      window.updateDashboardStats();
    }

    if (checkbox.checked && typeof showToast === 'function') {
      showToast(`Logged ${mealType} as completed! 🥗`, 'success');
    }
  };

  // Wire up Diet Type buttons
  const typeBtns = document.querySelectorAll('.diet-type-btn');
  typeBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      typeBtns.forEach(b => {
        b.classList.remove('active');
        b.style.background = 'var(--surface)';
        b.style.color = 'var(--primary)';
      });
      this.classList.add('active');
      this.style.background = 'var(--primary)';
      this.style.color = 'white';

      currentDietType = this.dataset.type || 'normal';
      renderDietPlan();
    });
  });

  // Wire up Day buttons
  const dayBtns = document.querySelectorAll('.diet-day-btn');
  dayBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      dayBtns.forEach(b => {
        b.classList.remove('active');
        b.style.background = 'var(--surface)';
        b.style.color = 'var(--ink)';
      });
      this.classList.add('active');
      this.style.background = 'var(--primary)';
      this.style.color = 'white';

      currentDay = parseInt(this.dataset.day, 10);
      renderDietPlan();
    });
  });

  // Highlight current day by default
  const todayBtn = document.querySelector(`.diet-day-btn[data-day="${currentDay}"]`);
  if (todayBtn) {
    dayBtns.forEach(b => {
      b.classList.remove('active');
      b.style.background = 'var(--surface)';
      b.style.color = 'var(--ink)';
    });
    todayBtn.classList.add('active');
    todayBtn.style.background = 'var(--primary)';
    todayBtn.style.color = 'white';
  }

  // Initial render
  renderDietPlan();
});
