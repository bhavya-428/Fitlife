document.addEventListener('DOMContentLoaded', () => {
  const btnCalc = document.getElementById('btn-calc-bmi');
  const bmiCmInput = document.getElementById('bmi-cm');
  const bmiKgInput = document.getElementById('bmi-kg');
  const bmiFtInput = document.getElementById('bmi-ft');
  const bmiInInput = document.getElementById('bmi-in');
  const bmiLbsInput = document.getElementById('bmi-lbs');

  const bmiResText = document.getElementById('bmi-res-text');
  const bmiCategory = document.getElementById('bmi-category');
  const bmiMarker = document.getElementById('bmi-marker');

  const metricContainer = document.getElementById('bmi-metric');
  const imperialContainer = document.getElementById('bmi-imperial');

  // Convert & Calculate BMI
  function calculateAndDisplayBMI(showNotification = false) {
    let heightCm = 0;
    let weightKg = 0;
    let bmi = 0;

    const isMetricVisible = metricContainer && metricContainer.style.display !== 'none';

    if (isMetricVisible || (bmiCmInput && bmiCmInput.value && bmiKgInput && bmiKgInput.value)) {
      heightCm = parseFloat(bmiCmInput ? bmiCmInput.value : 0);
      weightKg = parseFloat(bmiKgInput ? bmiKgInput.value : 0);

      if (heightCm > 0 && weightKg > 0) {
        const heightM = heightCm / 100;
        bmi = weightKg / (heightM * heightM);
      }
    }

    if ((!bmi || bmi <= 0) && (!isMetricVisible || (bmiLbsInput && bmiLbsInput.value))) {
      const ft = parseFloat(bmiFtInput ? bmiFtInput.value : 0) || 0;
      const inch = parseFloat(bmiInInput ? bmiInInput.value : 0) || 0;
      const lbs = parseFloat(bmiLbsInput ? bmiLbsInput.value : 0) || 0;

      const totalInches = (ft * 12) + inch;
      if (totalInches > 0 && lbs > 0) {
        bmi = (703 * lbs) / (totalInches * totalInches);
        heightCm = Math.round(totalInches * 2.54 * 10) / 10;
        weightKg = Math.round(lbs * 0.45359237 * 10) / 10;
      }
    }

    if (!bmi || isNaN(bmi) || bmi <= 0) {
      if (showNotification && typeof showToast === 'function') {
        showToast('Please enter valid height and weight values.', 'error');
      }
      return;
    }

    const formattedBmi = bmi.toFixed(1);

    // Determine category & gauge position
    let category = '';
    let categoryColor = 'var(--text-muted)';
    let markerPercent = 0;

    if (bmi < 18.5) {
      category = 'Underweight';
      categoryColor = 'var(--accent-water, #06b6d4)';
      // Under segment: 0% to 20%
      const minBmi = 12;
      const pct = Math.max(0, (bmi - minBmi) / (18.5 - minBmi));
      markerPercent = 2 + (pct * 18);
    } else if (bmi < 25.0) {
      category = 'Normal weight';
      categoryColor = 'var(--success, #10b981)';
      // Normal segment: 20% to 50%
      const pct = (bmi - 18.5) / (25.0 - 18.5);
      markerPercent = 20 + (pct * 30);
    } else if (bmi < 30.0) {
      category = 'Overweight';
      categoryColor = 'var(--accent-achievement, #f59e0b)';
      // Overweight segment: 50% to 70%
      const pct = (bmi - 25.0) / (30.0 - 25.0);
      markerPercent = 50 + (pct * 20);
    } else {
      category = 'Obese';
      categoryColor = 'var(--danger, #ef4444)';
      // Obese segment: 70% to 98%
      const maxBmi = 40;
      const pct = Math.min(1, (bmi - 30.0) / (maxBmi - 30.0));
      markerPercent = 70 + (pct * 28);
    }

    // Update UI
    if (bmiResText) {
      bmiResText.textContent = formattedBmi;
      bmiResText.style.color = categoryColor;
    }

    if (bmiCategory) {
      bmiCategory.textContent = category;
      bmiCategory.style.color = categoryColor;
    }

    if (bmiMarker) {
      bmiMarker.style.display = 'block';
      bmiMarker.style.left = `${markerPercent}%`;
      bmiMarker.style.background = categoryColor;
      bmiMarker.style.boxShadow = `0 0 6px ${categoryColor}`;
    }

    // Sync input fields
    if (heightCm > 0 && bmiCmInput && !bmiCmInput.value) bmiCmInput.value = heightCm;
    if (weightKg > 0 && bmiKgInput && !bmiKgInput.value) bmiKgInput.value = weightKg;

    if (heightCm > 0 && bmiFtInput && bmiInInput && (!bmiFtInput.value || !bmiInInput.value)) {
      const totalInches = heightCm / 2.54;
      const ft = Math.floor(totalInches / 12);
      const inch = Math.round(totalInches % 12);
      if (!bmiFtInput.value && ft >= 3 && ft <= 7) bmiFtInput.value = ft.toString();
      if (!bmiInInput.value && inch >= 0 && inch <= 11) bmiInInput.value = inch.toString();
    }
    if (weightKg > 0 && bmiLbsInput && !bmiLbsInput.value) {
      bmiLbsInput.value = Math.round(weightKg * 2.20462);
    }

    // Save to profile
    try {
      const profile = JSON.parse(localStorage.getItem('fitlife_profile') || '{}');
      profile.bmi = formattedBmi;
      if (heightCm > 0) profile.height = heightCm;
      if (weightKg > 0) profile.weight = weightKg;
      localStorage.setItem('fitlife_profile', JSON.stringify(profile));

      // Update on-page dashboard elements if present
      const dashBmi = document.getElementById('dash-bmi');
      if (dashBmi) dashBmi.textContent = formattedBmi;
      const statBmi = document.getElementById('stat-bmi');
      if (statBmi) statBmi.textContent = formattedBmi;
    } catch (e) {
      console.error('Error updating profile with BMI:', e);
    }

    if (showNotification && typeof showToast === 'function') {
      showToast(`BMI updated: ${formattedBmi} (${category})`, 'success');
    }
  }

  // Click Event Listener
  if (btnCalc) {
    btnCalc.addEventListener('click', (e) => {
      e.preventDefault();
      calculateAndDisplayBMI(true);
    });
  }

  // Also support enter key inside inputs
  [bmiCmInput, bmiKgInput, bmiLbsInput].forEach(input => {
    if (input) {
      input.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
          calculateAndDisplayBMI(true);
        }
      });
    }
  });

  // Prefill existing profile data on load
  try {
    const profile = JSON.parse(localStorage.getItem('fitlife_profile') || '{}');
    if (profile.height && bmiCmInput) {
      bmiCmInput.value = profile.height;
    }
    if (profile.weight && bmiKgInput) {
      bmiKgInput.value = profile.weight;
    }

    if (profile.height || profile.weight || profile.bmi) {
      calculateAndDisplayBMI(false);
    }
  } catch (e) {
    console.error('Error prefilling BMI data:', e);
  }
});
