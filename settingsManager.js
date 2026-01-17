/* ========================================
   SETTINGS MANAGER MODULE
======================================== */

// Function to handle logo upload
function handleLogoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  // Check if file is an image
  if (!file.type.match('image.*')) {
    showAlert('Please select an image file (JPEG, PNG, GIF)', 'error');
    return;
  }

  // Check file size (max 2MB)
  if (file.size > 2 * 1024 * 1024) {
    showAlert('Image size should be less than 2MB', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const logoData = e.target.result;
    
    // Save to localStorage
    localStorage.setItem('schoolLogo', logoData);
    
    // Update preview
    const logoPreview = document.getElementById('logoPreview');
    if (logoPreview) {
      logoPreview.innerHTML = `<img src="${logoData}" alt="School Logo" style="max-width: 100%; max-height: 100%; border: none; border-radius: 0; padding: 0;">`;
    }
    
    showAlert('Logo uploaded successfully', 'success');
  };
  reader.readAsDataURL(file);
}

// Function to load school settings from localStorage
function loadSchoolSettings() {
  const schoolName = localStorage.getItem('schoolName') || 'Heritage';
  const schoolMotto = localStorage.getItem('schoolMotto') || '';
  const schoolCode = localStorage.getItem('schoolCode') || '';
  const county = localStorage.getItem('county') || '';
  const poBox = localStorage.getItem('poBox') || '';
  const contactPerson = localStorage.getItem('contactPerson') || '';
  const schoolEmail = localStorage.getItem('schoolEmail') || '';
  const schoolPhone = localStorage.getItem('schoolPhone') || '';
  const schoolAddress = localStorage.getItem('schoolAddress') || '';
  const logo = localStorage.getItem('schoolLogo') || '';

  if (document.getElementById('schoolNameInput')) {
    document.getElementById('schoolNameInput').value = schoolName;
  }
  if (document.getElementById('schoolMottoInput')) {
    document.getElementById('schoolMottoInput').value = schoolMotto;
  }
  if (document.getElementById('schoolCodeInput')) {
    document.getElementById('schoolCodeInput').value = schoolCode;
  }
  if (document.getElementById('countySelect')) {
    document.getElementById('countySelect').value = county;
  }
  if (document.getElementById('poBoxInput')) {
    document.getElementById('poBoxInput').value = poBox;
  }
  if (document.getElementById('contactPersonInput')) {
    document.getElementById('contactPersonInput').value = contactPerson;
  }
  if (document.getElementById('schoolEmailInput')) {
    document.getElementById('schoolEmailInput').value = schoolEmail;
  }
  // Add phone and address fields
  if (document.getElementById('schoolPhoneInput')) {
    document.getElementById('schoolPhoneInput').value = schoolPhone;
  }
  if (document.getElementById('schoolAddressInput')) {
    document.getElementById('schoolAddressInput').value = schoolAddress;
  }
  if (document.getElementById('logoPreview') && logo) {
    document.getElementById('logoPreview').innerHTML = `<img src="${logo}" alt="School Logo" style="max-width: 100%; max-height: 100%; border: none; border-radius: 0; padding: 0;">`;
  }
  
  // Always save to the format expected by reportManager
  const schoolSettings = {
    name: schoolName,
    motto: schoolMotto,
    code: schoolCode,
    county: county,
    poBox: poBox,
    contactPerson: contactPerson,
    email: schoolEmail,
    phone: schoolPhone,
    address: schoolAddress,
    logo: logo
  };
  localStorage.setItem('schoolSettings', JSON.stringify(schoolSettings));
}

// Function to save school settings to localStorage
function saveSchoolSettings() {
  // Get values from form fields
  const schoolNameInput = document.getElementById('schoolNameInput');
  const schoolMottoInput = document.getElementById('schoolMottoInput');
  const schoolCodeInput = document.getElementById('schoolCodeInput');
  const countySelect = document.getElementById('countySelect');
  const poBoxInput = document.getElementById('poBoxInput');
  const contactPersonInput = document.getElementById('contactPersonInput');
  const schoolEmailInput = document.getElementById('schoolEmailInput');
  const schoolPhoneInput = document.getElementById('schoolPhoneInput');
  const schoolAddressInput = document.getElementById('schoolAddressInput');

  // Get values or use defaults
  const schoolName = schoolNameInput ? (schoolNameInput.value || 'Heritage') : 'Heritage';
  const schoolMotto = schoolMottoInput ? schoolMottoInput.value : '';
  const schoolCode = schoolCodeInput ? schoolCodeInput.value : '';
  const county = countySelect ? countySelect.value : '';
  const poBox = poBoxInput ? poBoxInput.value : '';
  const contactPerson = contactPersonInput ? contactPersonInput.value : '';
  const schoolEmail = schoolEmailInput ? schoolEmailInput.value : '';
  const schoolPhone = schoolPhoneInput ? schoolPhoneInput.value : '';
  const schoolAddress = schoolAddressInput ? schoolAddressInput.value : '';

  // Save individual settings to localStorage
  localStorage.setItem('schoolName', schoolName);
  localStorage.setItem('schoolMotto', schoolMotto);
  localStorage.setItem('schoolCode', schoolCode);
  localStorage.setItem('county', county);
  localStorage.setItem('poBox', poBox);
  localStorage.setItem('contactPerson', contactPerson);
  localStorage.setItem('schoolEmail', schoolEmail);
  localStorage.setItem('schoolPhone', schoolPhone);
  localStorage.setItem('schoolAddress', schoolAddress);
  // Note: schoolLogo is handled separately in handleLogoUpload function

  // Update the school name in the UI
  const schoolNameDisplay = document.getElementById('schoolName');
  if (schoolNameDisplay) {
    schoolNameDisplay.textContent = schoolName || 'SCHOOL';
  }

  // Also save to the format expected by reportManager
  const schoolSettings = {
    name: schoolName,
    motto: schoolMotto,
    code: schoolCode,
    county: county,
    poBox: poBox,
    contactPerson: contactPerson,
    email: schoolEmail,
    phone: schoolPhone,
    address: schoolAddress,
    logo: localStorage.getItem('schoolLogo') || ''
  };
  
  // Debug log the settings being saved
  console.log('Saving schoolSettings to localStorage:', schoolSettings);
  localStorage.setItem('schoolSettings', JSON.stringify(schoolSettings));

  // Dispatch event to notify other parts of the app
  console.log('Dispatching schoolSettingsUpdated event');
  window.dispatchEvent(new CustomEvent('schoolSettingsUpdated', { detail: schoolSettings }));

  showAlert('School settings saved successfully.', 'success');
}
