document.addEventListener('DOMContentLoaded', () => {
  // Load Profile
  const profile = JSON.parse(localStorage.getItem('fitlife_profile') || '{}');
  
  // Extract and normalize values
  const weight = parseFloat(profile.weight) || 70; // kg
  const height = parseFloat(profile.height) || 170; // cm
  let age = parseInt(profile.age);
  if (isNaN(age) && profile.dob) {
    const dob = new Date(profile.dob);
    const diff = Date.now() - dob.getTime();
    age = Math.abs(new Date(diff).getUTCFullYear() - 1970);
  }
  if (isNaN(age)) age = 25;
  
  const gender = profile.gender || 'Male';
  const activityLevel = profile.activityLevel || 'Moderately Active';
  let currentGoal = profile.goal || 'Lose Weight';

  // UI Elements
  const tdeeVal = document.getElementById('tdee-val');
  const proVal = document.getElementById('pro-val');
  const carbVal = document.getElementById('carb-val');
  const fatVal = document.getElementById('fat-val');
  
  const statWeight = document.getElementById('stat-weight');
  const statHeight = document.getElementById('stat-height');
  const statAge = document.getElementById('stat-age');
  const statBmi = document.getElementById('stat-bmi');
  const statActivity = document.getElementById('stat-activity');
  const goalSelector = document.getElementById('goal-selector');

  // Set dropdown to current profile goal
  Array.from(goalSelector.options).forEach(opt => {
    if (opt.value === currentGoal || opt.value.includes(currentGoal.split(' ')[0])) {
      opt.selected = true;
      currentGoal = opt.value; // Normalize
    }
  });

  // Calculate Metrics
  function calculateMetrics(goal) {
    // Mifflin-St Jeor Equation for BMR
    let bmr = (10 * weight) + (6.25 * height) - (5 * age);
    bmr = gender === 'Female' ? bmr - 161 : bmr + 5;

    // Activity Multiplier
    let multiplier = 1.2; // Sedentary
    if (activityLevel.includes('Light')) multiplier = 1.375;
    if (activityLevel.includes('Moderate')) multiplier = 1.55;
    if (activityLevel.includes('Very')) multiplier = 1.725;
    
    const tdee = Math.round(bmr * multiplier);

    // Goal Calorie Target
    let targetCals = tdee;
    if (goal === 'Lose Weight') targetCals -= 500;
    if (goal === 'Gain Weight') targetCals += 500;

    // Macros
    // Protein: 2g/kg for gain, 1.8g/kg for loss, 1.5g/kg for maintain
    let proPerKg = 1.5;
    if (goal === 'Lose Weight') proPerKg = 1.8;
    if (goal === 'Gain Weight') proPerKg = 2.0;

    const protein = Math.round(weight * proPerKg);
    const proCals = protein * 4;

    // Fats: 25% of total calories
    const fats = Math.round((targetCals * 0.25) / 9);
    const fatCals = fats * 9;

    // Carbs: Remaining
    const carbs = Math.round((targetCals - proCals - fatCals) / 4);

    // BMI
    const bmi = (weight / Math.pow(height / 100, 2)).toFixed(1);

    return { tdee, targetCals, protein, carbs, fats, bmi };
  }

  function updateMetricsUI(goal) {
    const metrics = calculateMetrics(goal);
    
    tdeeVal.textContent = metrics.targetCals;
    proVal.textContent = metrics.protein + 'g';
    carbVal.textContent = metrics.carbs + 'g';
    fatVal.textContent = metrics.fats + 'g';

    statWeight.textContent = weight + ' kg';
    statHeight.textContent = height + ' cm';
    statAge.textContent = age + ' yrs';
    statBmi.textContent = metrics.bmi;
    statActivity.textContent = activityLevel;
    
    // Calculate water goal (roughly 35ml per kg)
    let waterGlasses = Math.round((weight * 35) / 250); // 250ml glass
    document.getElementById('water-intake-goal').textContent = waterGlasses;
  }

  // Define the massive blueprint database for 3 Goals x 3 Plans
  // In a real app with AI, this would be fetched from an API endpoint using the calculated macros.
  const dietBlueprints = {
    'Lose Weight': [
      // Plan 1
      [
        { meal: 'Breakfast', title: 'Oatmeal & Berry Bowl', desc: 'Rolled oats cooked with water, topped with mixed berries.', icon: 'sun' },
        { meal: 'Morning Snack', title: 'Greek Yogurt', desc: 'Low-fat Greek yogurt with a pinch of cinnamon.', icon: 'coffee' },
        { meal: 'Lunch', title: 'Grilled Chicken Salad', desc: 'Chicken breast over leafy greens with balsamic vinaigrette.', icon: 'sun-dim' },
        { meal: 'Evening Snack', title: 'Apple Slices', desc: 'Sliced green apple with 1 tbsp of almond butter.', icon: 'sunset' },
        { meal: 'Dinner', title: 'Baked Salmon & Asparagus', desc: 'Oven-baked salmon filet with steamed asparagus.', icon: 'moon' }
      ],
      // Plan 2
      [
        { meal: 'Breakfast', title: 'Egg White Scramble', desc: '4 egg whites scrambled with spinach and tomatoes.', icon: 'sun' },
        { meal: 'Morning Snack', title: 'Handful of Almonds', desc: '15 raw almonds for healthy fats.', icon: 'coffee' },
        { meal: 'Lunch', title: 'Turkey Wrap', desc: 'Lean turkey slice in a whole wheat wrap with mustard.', icon: 'sun-dim' },
        { meal: 'Evening Snack', title: 'Carrot Sticks & Hummus', desc: 'Fresh carrot sticks with 2 tbsp hummus.', icon: 'sunset' },
        { meal: 'Dinner', title: 'Zucchini Noodles & Meatballs', desc: 'Zoodles with lean turkey meatballs in marinara sauce.', icon: 'moon' }
      ],
      // Plan 3
      [
        { meal: 'Breakfast', title: 'Protein Smoothie', desc: 'Whey protein, water, half a banana, and a handful of spinach.', icon: 'sun' },
        { meal: 'Morning Snack', title: 'Boiled Eggs', desc: '2 hard-boiled eggs (1 yolk).', icon: 'coffee' },
        { meal: 'Lunch', title: 'Tuna Salad', desc: 'Canned tuna mixed with Greek yogurt and celery.', icon: 'sun-dim' },
        { meal: 'Evening Snack', title: 'Cottage Cheese', desc: 'Low-fat cottage cheese with black pepper.', icon: 'sunset' },
        { meal: 'Dinner', title: 'Chicken Stir-fry', desc: 'Diced chicken breast stir-fried with broccoli and soy sauce.', icon: 'moon' }
      ]
    ],
    'Gain Weight': [
      // Plan 1
      [
        { meal: 'Breakfast', title: 'Mass Builder Shake & Toast', desc: 'Whole milk, protein, oats, peanut butter blended. 2 slices of toast.', icon: 'sun' },
        { meal: 'Morning Snack', title: 'Mixed Nuts & Dates', desc: 'Handful of mixed nuts (walnuts, almonds) and 3 dates.', icon: 'coffee' },
        { meal: 'Lunch', title: 'Beef & Rice Bowl', desc: 'Ground beef (80/20) over a large portion of white rice.', icon: 'sun-dim' },
        { meal: 'Evening Snack', title: 'Peanut Butter Sandwich', desc: '2 thick slices of bread with generous peanut butter.', icon: 'sunset' },
        { meal: 'Dinner', title: 'Chicken Pasta', desc: 'Grilled chicken breast tossed in creamy pasta.', icon: 'moon' }
      ],
      // Plan 2
      [
        { meal: 'Breakfast', title: '4-Egg Omelet & Hashbrowns', desc: '4 whole eggs cooked in butter with a side of crispy hashbrowns.', icon: 'sun' },
        { meal: 'Morning Snack', title: 'Protein Bar & Milk', desc: 'High calorie protein bar with a glass of whole milk.', icon: 'coffee' },
        { meal: 'Lunch', title: 'Double Chicken Wrap', desc: 'Two large tortillas packed with chicken, cheese, and mayo.', icon: 'sun-dim' },
        { meal: 'Evening Snack', title: 'Avocado Toast', desc: '2 slices of sourdough with a full mashed avocado.', icon: 'sunset' },
        { meal: 'Dinner', title: 'Steak & Sweet Potato', desc: 'Ribeye steak with a large baked sweet potato.', icon: 'moon' }
      ],
      // Plan 3
      [
        { meal: 'Breakfast', title: 'Pancakes with Syrup', desc: 'Stack of 4 pancakes with butter and maple syrup.', icon: 'sun' },
        { meal: 'Morning Snack', title: 'Trail Mix', desc: 'High-calorie trail mix with chocolate chips and dried fruit.', icon: 'coffee' },
        { meal: 'Lunch', title: 'Salmon & Quinoa', desc: 'Large salmon fillet over a bed of fluffy quinoa.', icon: 'sun-dim' },
        { meal: 'Evening Snack', title: 'Greek Yogurt & Honey', desc: 'Full-fat Greek yogurt drizzled with honey and granola.', icon: 'sunset' },
        { meal: 'Dinner', title: 'Pork Chops & Mashed Potatoes', desc: 'Two thick pork chops with creamy mashed potatoes.', icon: 'moon' }
      ]
    ],
    'Maintain Fitness': [
      // Plan 1
      [
        { meal: 'Breakfast', title: 'Avocado Egg Toast', desc: '1 slice of whole wheat toast, half avocado, 1 poached egg.', icon: 'sun' },
        { meal: 'Morning Snack', title: 'Fresh Fruit Bowl', desc: 'Mixed seasonal fruits.', icon: 'coffee' },
        { meal: 'Lunch', title: 'Quinoa Bowl', desc: 'Quinoa, black beans, corn, and grilled chicken.', icon: 'sun-dim' },
        { meal: 'Evening Snack', title: 'Rice Cakes & Peanut Butter', desc: '2 rice cakes with 1 tbsp peanut butter.', icon: 'sunset' },
        { meal: 'Dinner', title: 'Grilled Fish & Veggies', desc: 'White fish fillet with roasted seasonal vegetables.', icon: 'moon' }
      ],
      // Plan 2
      [
        { meal: 'Breakfast', title: 'Smoothie Bowl', desc: 'Acai blend topped with chia seeds and a little granola.', icon: 'sun' },
        { meal: 'Morning Snack', title: 'Handful of Walnuts', desc: 'Great for brain health and maintenance.', icon: 'coffee' },
        { meal: 'Lunch', title: 'Turkey Sandwich', desc: 'Whole grain bread, turkey, lettuce, tomato, light mayo.', icon: 'sun-dim' },
        { meal: 'Evening Snack', title: 'Edamame', desc: 'Steamed edamame pods with sea salt.', icon: 'sunset' },
        { meal: 'Dinner', title: 'Chicken Fajitas', desc: 'Chicken strips, bell peppers, and onions in corn tortillas.', icon: 'moon' }
      ],
      // Plan 3
      [
        { meal: 'Breakfast', title: 'Cereal & Milk', desc: 'Fortified whole grain cereal with semi-skimmed milk.', icon: 'sun' },
        { meal: 'Morning Snack', title: 'Cheese & Crackers', desc: 'A few cubes of cheese with whole wheat crackers.', icon: 'coffee' },
        { meal: 'Lunch', title: 'Lentil Soup & Bread', desc: 'A warm bowl of lentil soup with a slice of crusty bread.', icon: 'sun-dim' },
        { meal: 'Evening Snack', title: 'Apple Slices', desc: 'Crisp apple slices.', icon: 'sunset' },
        { meal: 'Dinner', title: 'Beef Stir-fry', desc: 'Lean beef strips stir-fried with mixed Asian greens.', icon: 'moon' }
      ]
    ]
  };

  const workoutBlueprints = {
    'Lose Weight': [
      // Plan 1
      {
        duration: '45 mins', level: 'Intermediate',
        routine: [
          { name: 'Jumping Jacks (Warm-up)', reps: '3 mins' },
          { name: 'HIIT Sprints', reps: '10x 30s On / 30s Off' },
          { name: 'Burpees', reps: '3 sets of 15' },
          { name: 'Mountain Climbers', reps: '3 sets of 40' },
          { name: 'Plank Hold', reps: '3 sets of 60s' },
          { name: 'Light Jog (Cool-down)', reps: '5 mins' }
        ]
      },
      // Plan 2
      {
        duration: '40 mins', level: 'Beginner',
        routine: [
          { name: 'Brisk Walk (Warm-up)', reps: '5 mins' },
          { name: 'Bodyweight Squats', reps: '3 sets of 20' },
          { name: 'Walking Lunges', reps: '3 sets of 20 (Total)' },
          { name: 'Push-ups (Kneeling)', reps: '3 sets to failure' },
          { name: 'Bicycle Crunches', reps: '3 sets of 30' },
          { name: 'Stretching (Cool-down)', reps: '5 mins' }
        ]
      },
      // Plan 3
      {
        duration: '50 mins', level: 'Advanced',
        routine: [
          { name: 'Jump Rope (Warm-up)', reps: '5 mins' },
          { name: 'Kettlebell Swings', reps: '4 sets of 20' },
          { name: 'Box Jumps', reps: '4 sets of 12' },
          { name: 'Battle Ropes', reps: '4 sets of 45s' },
          { name: 'Russian Twists', reps: '3 sets of 40' },
          { name: 'Yoga Flow (Cool-down)', reps: '10 mins' }
        ]
      }
    ],
    'Gain Weight': [
      // Plan 1
      {
        duration: '60 mins', level: 'Advanced',
        routine: [
          { name: 'Dynamic Stretching (Warm-up)', reps: '5 mins' },
          { name: 'Barbell Back Squats', reps: '4 sets of 8 reps' },
          { name: 'Leg Press', reps: '3 sets of 10 reps' },
          { name: 'Romanian Deadlifts', reps: '3 sets of 10 reps' },
          { name: 'Calf Raises', reps: '4 sets of 15 reps' },
          { name: 'Foam Rolling (Cool-down)', reps: '5 mins' }
        ]
      },
      // Plan 2
      {
        duration: '55 mins', level: 'Intermediate',
        routine: [
          { name: 'Arm Circles (Warm-up)', reps: '5 mins' },
          { name: 'Barbell Bench Press', reps: '4 sets of 8 reps' },
          { name: 'Incline Dumbbell Press', reps: '3 sets of 10 reps' },
          { name: 'Overhead Shoulder Press', reps: '3 sets of 10 reps' },
          { name: 'Tricep Pushdowns', reps: '3 sets of 12 reps' },
          { name: 'Light Stretching (Cool-down)', reps: '5 mins' }
        ]
      },
      // Plan 3
      {
        duration: '60 mins', level: 'Intermediate',
        routine: [
          { name: 'Rowing Machine (Warm-up)', reps: '5 mins' },
          { name: 'Conventional Deadlifts', reps: '4 sets of 5 reps' },
          { name: 'Pull-ups', reps: '3 sets to failure' },
          { name: 'Barbell Rows', reps: '3 sets of 10 reps' },
          { name: 'Barbell Bicep Curls', reps: '3 sets of 12 reps' },
          { name: 'Lat Stretches (Cool-down)', reps: '5 mins' }
        ]
      }
    ],
    'Maintain Fitness': [
      // Plan 1
      {
        duration: '45 mins', level: 'Beginner',
        routine: [
          { name: 'Light Jog (Warm-up)', reps: '5 mins' },
          { name: 'Dumbbell Goblet Squats', reps: '3 sets of 12 reps' },
          { name: 'Dumbbell Rows', reps: '3 sets of 12 reps' },
          { name: 'Push-ups', reps: '3 sets of 15 reps' },
          { name: 'Plank', reps: '3 sets of 45s' },
          { name: 'Static Stretching (Cool-down)', reps: '5 mins' }
        ]
      },
      // Plan 2
      {
        duration: '60 mins', level: 'Intermediate',
        routine: [
          { name: 'Cycling (Warm-up)', reps: '10 mins' },
          { name: 'Step-ups', reps: '3 sets of 12 per leg' },
          { name: 'Dumbbell Overhead Press', reps: '3 sets of 12 reps' },
          { name: 'Lat Pulldowns', reps: '3 sets of 12 reps' },
          { name: 'Leg Raises', reps: '3 sets of 20 reps' },
          { name: 'Yoga (Cool-down)', reps: '10 mins' }
        ]
      },
      // Plan 3
      {
        duration: '30 mins', level: 'Beginner',
        routine: [
          { name: 'Sun Salutations', reps: '5 mins' },
          { name: 'Warrior Poses', reps: '10 mins' },
          { name: 'Downward Dog to Cobra', reps: '5 mins' },
          { name: 'Seated Forward Bend', reps: '5 mins' },
          { name: 'Corpse Pose (Savasana)', reps: '5 mins' },
        ]
      }
    ]
  };

  const dietContainer = document.getElementById('diet-plan-container');
  const workoutContainer = document.getElementById('workout-plan-container');
  const workoutDur = document.getElementById('workout-duration');
  const workoutLvl = document.getElementById('workout-level');

  function renderPlan(goal, planIndex) {
    const diets = dietBlueprints[goal] || dietBlueprints['Lose Weight'];
    const workouts = workoutBlueprints[goal] || workoutBlueprints['Lose Weight'];
    
    const diet = diets[planIndex];
    const workout = workouts[planIndex];

    // Render Diet
    dietContainer.innerHTML = diet.map(d => `
      <div class="rec-meal-row">
        <div style="width: 48px; height: 48px; border-radius: 12px; background: var(--bg-color); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <i data-lucide="${d.icon}" style="width: 24px; height: 24px; color: var(--text-muted);"></i>
        </div>
        <div>
          <h4 style="margin: 0 0 0.25rem 0; color: var(--ink); font-size: 1rem;">${d.meal} <span style="font-weight: 400; color: var(--text-muted); font-size: 0.9rem;">— ${d.title}</span></h4>
          <p class="text-muted" style="margin: 0; font-size: 0.875rem;">${d.desc}</p>
        </div>
      </div>
    `).join('');

    // Render Workout
    workoutDur.textContent = workout.duration;
    workoutLvl.textContent = workout.level;
    
    workoutContainer.innerHTML = workout.routine.map((w, i) => `
      <div class="workout-exercise-row">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <div style="width: 28px; height: 28px; border-radius: 50%; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 700;">${i+1}</div>
          <span style="font-weight: 600; color: var(--ink);">${w.name}</span>
        </div>
        <span style="font-size: 0.875rem; color: var(--text-muted); font-weight: 600;">${w.reps}</span>
      </div>
    `).join('');

    if (window.lucide) window.lucide.createIcons();
  }

  // Handle Tab Switching
  const tabs = document.querySelectorAll('.plan-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      tabs.forEach(t => t.classList.remove('active'));
      e.target.classList.add('active');
      const planIndex = parseInt(e.target.getAttribute('data-plan')) - 1;
      renderPlan(currentGoal, planIndex);
    });
  });

  // Handle Goal Change
  goalSelector.addEventListener('change', (e) => {
    currentGoal = e.target.value;
    updateMetricsUI(currentGoal);
    
    // Reset to Plan 1
    tabs.forEach(t => t.classList.remove('active'));
    tabs[0].classList.add('active');
    
    renderPlan(currentGoal, 0);
  });

  // Initial Render
  updateMetricsUI(currentGoal);
  renderPlan(currentGoal, 0);

});
