document.addEventListener('DOMContentLoaded', function () {
  let allDataEntries = [];
  let allDataVisible = false; // By default, All Data is hidden

  // Utility functions
  function formatAadharNumber(number) {
    if (!number) return '';
    // Remove all spaces and special characters
    const clean = number.replace(/[\s-]/g, '');
    // Format as XXXX XXXX XXXX
    return clean.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
  }

  function cleanSearchTerm(term) {
    return term.replace(/[\s-]/g, '');
  }

  function createDataEntryHTML(entry) {
    // Check if entry is from collect data (no bankType)
    const isFromCollectData = !entry.bankType;
    
    // Determine which buttons to show based on bank type
    const showPassbookButtons = isFromCollectData || entry.bankType === 'UBGB';
    const showIndusindButtons = !isFromCollectData && entry.bankType === 'INDUSIND';

    // Format CIF ID
    let cifIdDisplay = entry.cifId;
    if (!cifIdDisplay || cifIdDisplay.trim() === '' || cifIdDisplay.trim() === 'NOT PROVIDED' || cifIdDisplay.trim() === 'undefined' || cifIdDisplay.trim() === 'null') {
      cifIdDisplay = entry.bankType === 'UBGB' ? '**********' : '********';
    }

    return `
      <div class="data-item" data-id="${entry.id}">
        <div class="data-content">
          <div class="data-field">
            <span class="field-label">Full Name</span>
            <span class="field-value">${entry.fullName || 'Not provided'}</span>
          </div>
          <div class="data-field">
            <span class="field-label">Father/Hus Name</span>
            <span class="field-value">${entry.fsName || 'Not provided'}</span>
          </div>
          <div class="data-field">
            <span class="field-label">CIF ID</span>
            <span class="field-value">${cifIdDisplay}</span>
          </div>
          <div class="data-field">
            <span class="field-label">Account Number</span>
            <span class="field-value">${entry.accountNumber || 'Not provided'}</span>
          </div>
          <div class="data-field">
            <span class="field-label">Aadhar Number</span>
            <span class="field-value">${formatAadharNumber(entry.aadharNumber) || 'Not provided'}</span>
          </div>
          <div class="data-field">
            <span class="field-label">Mobile Number</span>
            <span class="field-value">${entry.mobile || 'Not provided'}</span>
          </div>
        </div>
        <div class="timestamp">
          ${new Date(entry.timestamp).toLocaleString()}
        </div>
        <div class="action-buttons" style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
          ${showPassbookButtons ? `
            <button class="btn btn-pass" data-action="passbook2">Passbook (Direct)</button>
            <button class="btn btn-pass" data-action="passbook">Passbook2</button>
          ` : ''}
          <button class="btn btn-copy" data-action="copy">Copy</button>
          <button class="btn btn-edit" data-action="edit">Edit</button>
          <button class="btn btn-cancel" data-action="delete">Delete</button>
          ${showIndusindButtons ? `
            <button class="btn btn-indusind btn-pass" data-action="Indusind">Indusind (Direct)</button>
            <button class="btn btn-indusind2 btn-pass" data-action="Indusind2">Indusind2</button>
          ` : ''}
        </div>
      </div>
    `;
  }

  function displayEmptyState(container, message) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>${message}</h3>
        <p>Try a different search term</p>
      </div>
    `;
  }

  // Add toggle button to All Data section header
  const allSectionHeader = document.querySelector('#allSection .section-header .section-title');
  if (allSectionHeader) {
    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'toggleAllDataBtn';
    toggleBtn.textContent = 'View: Off';
    toggleBtn.style.marginLeft = '16px';
    toggleBtn.style.padding = '4px 12px';
    toggleBtn.style.borderRadius = '6px';
    toggleBtn.style.border = '1px solid #d1d5db';
    toggleBtn.style.background = '#f3f4f6';
    toggleBtn.style.cursor = 'pointer';
    toggleBtn.style.fontWeight = '500';
    toggleBtn.style.fontSize = '13px';
    allSectionHeader.appendChild(toggleBtn);

    toggleBtn.addEventListener('click', function () {
      allDataVisible = !allDataVisible;
      toggleBtn.textContent = 'View: ' + (allDataVisible ? 'On' : 'Off');
      const allDataGrid = document.getElementById('allData');
      if (allDataGrid) {
        allDataGrid.style.display = allDataVisible ? '' : 'none';
      }
    });
  }

  // By default, hide All Data grid
  const allDataGrid = document.getElementById('allData');
  if (allDataGrid) {
    allDataGrid.style.display = 'none';
  }

  function loadData() {
    if (chrome && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['allData'], (result) => {
        allDataEntries = result.allData || [];
        displayData();
      });
    }
  }

  function displayData() {
    const allDataGrid = document.getElementById('allData');
    const todayDataGrid = document.getElementById('todayData');
    if (!allDataGrid || !todayDataGrid) return;

    // Sort data by timestamp in descending order (newest first)
    const sortedData = [...allDataEntries].sort((a, b) => b.timestamp - a.timestamp);
    const today = new Date().toDateString();
    const todayData = sortedData.filter(entry =>
      new Date(entry.timestamp).toDateString() === today
    );

    // Display Today's Data
    if (todayData.length > 0) {
      todayDataGrid.innerHTML = todayData.map(createDataEntryHTML).join('');
    } else {
      displayEmptyState(todayDataGrid, 'No data collected today');
    }

    // Display All Data
    if (sortedData.length > 0) {
      allDataGrid.innerHTML = sortedData.map(createDataEntryHTML).join('');
    } else {
      displayEmptyState(allDataGrid, 'No data available');
    }

    // Update counts
    document.getElementById('todayCount').textContent = todayData.length;
    document.getElementById('totalCount').textContent = sortedData.length;
  }

  function updateDataDisplay(filteredData) {
    const today = new Date().toDateString();
    const todayFiltered = filteredData.filter(entry =>
      new Date(entry.timestamp).toDateString() === today
    );

    // Sort data by timestamp (newest first)
    const sortedFilteredData = [...filteredData].sort((a, b) => b.timestamp - a.timestamp);
    const sortedTodayFiltered = [...todayFiltered].sort((a, b) => b.timestamp - a.timestamp);

    // Update counts
    document.getElementById('todayCount').textContent = sortedTodayFiltered.length;
    document.getElementById('totalCount').textContent = sortedFilteredData.length;

    // Update the grids
    const todayDataGrid = document.getElementById('todayData');
    const allDataGrid = document.getElementById('allData');

    // Display Today's Data
    if (sortedTodayFiltered.length > 0) {
      todayDataGrid.innerHTML = sortedTodayFiltered.map(createDataEntryHTML).join('');
    } else {
      displayEmptyState(todayDataGrid, 'No matching data for today');
    }

    // Display All Data
    if (sortedFilteredData.length > 0) {
      allDataGrid.innerHTML = sortedFilteredData.map(createDataEntryHTML).join('');
    } else {
      displayEmptyState(allDataGrid, 'No matching data found');
    }
  }

  function searchData(searchTerm) {
    if (!searchTerm) {
      displayData();
      return;
    }

    const cleanTerm = cleanSearchTerm(searchTerm);
    const searchTermLower = searchTerm.toLowerCase();

    const filteredData = allDataEntries.filter(entry => {
      // Clean the values for comparison
      const cleanAadhar = cleanSearchTerm(entry.aadharNumber || '');
      const cleanAccount = cleanSearchTerm(entry.accountNumber || '');
      const cleanMobile = cleanSearchTerm(entry.mobile || '');
      const cleanCifId = cleanSearchTerm(entry.cifId || '');

      // Check if any field contains the search term
      return (
        // Text fields - partial match
        (entry.fullName || '').toLowerCase().includes(searchTermLower) ||
        (entry.fsName || '').toLowerCase().includes(searchTermLower) ||
        // Number fields - partial match without spaces
        cleanAadhar.includes(cleanTerm) ||
        cleanAccount.includes(cleanTerm) ||
        cleanMobile.includes(cleanTerm) ||
        cleanCifId.includes(cleanTerm)
      );
    });

    updateDataDisplay(filteredData);
  }

  // Initialize search functionality
  const searchBox = document.getElementById('searchBox');
  if (searchBox) {
    searchBox.addEventListener('input', function (e) {
      searchData(e.target.value.trim());
    });
  }

  // Add Create button next to search box
  const searchContainer = document.querySelector('.search-container');
  if (searchContainer) {
    const createButton = document.createElement('button');
    createButton.className = 'btn btn-edit';
    createButton.style.marginRight = '10px';
    createButton.style.position = 'absolute';
    createButton.style.right = '0';
    createButton.style.top = '50%';
    createButton.style.transform = 'translateY(-50%)';
    createButton.textContent = 'Create';
    createButton.addEventListener('click', showCreateProfileModal);
    searchContainer.appendChild(createButton);
  }

  // Function to show create profile modal
  function showCreateProfileModal() {
    const modalHTML = `
      <div class="edit-modal" id="createModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3>Create New Profile</h3>
            <button class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <form id="createForm">
              <div class="form-group">
                <label for="createFullName">Full Name *</label>
                <input type="text" id="createFullName" required>
              </div>
              <div class="form-group">
                <label for="createFsName">Father/Husband Name</label>
                <input type="text" id="createFsName">
              </div>
              <div class="form-group">
                <label for="createBankType">Bank Type *</label>
                <select id="createBankType" required>
                  <option value="">Select Bank Type</option>
                  <option value="UBGB">UBGB</option>
                  <option value="INDUSIND">Indusind</option>
                </select>
              </div>
              <div class="form-group">
                <label for="createCifId">CIF ID</label>
                <input type="text" id="createCifId">
                <small class="cif-hint" style="color: #6b7280; font-size: 13px; margin-top: 4px;"></small>
              </div>
              <div class="form-group">
                <label for="createAccountNumber">Account Number *</label>
                <input type="text" id="createAccountNumber" required 
                       placeholder="XXX XXX XXX XXX"
                       maxlength="15">
                <small class="account-hint" style="color: #6b7280; font-size: 13px; margin-top: 4px;"></small>
              </div>
              <div class="form-group">
                <label for="createAccountNumberConfirm">Confirm Account Number *</label>
                <input type="text" id="createAccountNumberConfirm" required 
                       placeholder="XXXX XXXX XXXX"
                       maxlength="14">
                <small class="account-confirm-error" style="color: #ef4444; font-size: 13px; margin-top: 4px; display: none;"></small>
              </div>
              <div class="form-group">
                <label for="createAadharNumber">Aadhar Number</label>
                <input type="text" id="createAadharNumber" 
                       pattern="[0-9]{4} [0-9]{4} [0-9]{4}" 
                       placeholder="XXXX XXXX XXXX"
                       maxlength="14">
                <small class="aadhar-error" style="color: red; display: none;"></small>
              </div>
              <div class="form-group">
                <label for="createMobile">Mobile Number</label>
                <input type="text" id="createMobile" 
                       placeholder="XXXXX XXXXX"
                       maxlength="11">
              </div>
              <div class="form-group">
                <label for="createMobileConfirm">Confirm Mobile Number</label>
                <input type="text" id="createMobileConfirm" 
                       placeholder="XXXX XXXX XX"
                       maxlength="12">
                <small class="mobile-confirm-error" style="color: #ef4444; font-size: 13px; margin-top: 4px; display: none;"></small>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-cancel" id="cancelCreate">Cancel</button>
            <button class="btn btn-save" id="saveCreate">Create Profile</button>
          </div>
        </div>
      </div>
    `;

    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    const modal = document.getElementById('createModal');

    // Verhoeff tables for Aadhar validation
    const d = [
      [0,1,2,3,4,5,6,7,8,9],
      [1,2,3,4,0,6,7,8,9,5],
      [2,3,4,0,1,7,8,9,5,6],
      [3,4,0,1,2,8,9,5,6,7],
      [4,0,1,2,3,9,5,6,7,8],
      [5,9,8,7,6,0,4,3,2,1],
      [6,5,9,8,7,1,0,4,3,2],
      [7,6,5,9,8,2,1,0,4,3],
      [8,7,6,5,9,3,2,1,0,4],
      [9,8,7,6,5,4,3,2,1,0]
    ];

    const p = [
      [0,1,2,3,4,5,6,7,8,9],
      [1,5,7,6,2,8,3,0,9,4],
      [5,8,0,3,7,9,6,1,4,2],
      [8,9,1,6,0,4,3,5,2,7],
      [9,4,5,3,1,2,6,8,7,0],
      [4,2,8,6,5,7,3,9,0,1],
      [2,7,9,3,8,0,6,4,1,5],
      [7,0,4,6,9,1,3,2,5,8]
    ];

    const inv = [0,4,3,2,1,5,6,7,8,9];

    function validateVerhoeff(num) {
      let c = 0;
      const myArray = num.split('').reverse().map(Number);
      for (let i = 0; i < myArray.length; i++) {
        c = d[c][p[i % 8][myArray[i]]];
      }
      return c === 0;
    }

    // Handle bank type change
    const bankTypeSelect = modal.querySelector('#createBankType');
    const accountInput = modal.querySelector('#createAccountNumber');
    const accountConfirmInput = modal.querySelector('#createAccountNumberConfirm');
    const accountHint = modal.querySelector('.account-hint');
    const cifHint = modal.querySelector('.cif-hint');

    // Initially disable account number inputs
    accountInput.disabled = true;
    accountConfirmInput.disabled = true;

    bankTypeSelect.addEventListener('change', function() {
      const bankType = this.value;
      // Clear account number inputs when bank type changes
      accountInput.value = '';
      accountConfirmInput.value = '';
      
      if (bankType === 'UBGB') {
        accountHint.textContent = 'Account number must be 16 digits';
        cifHint.textContent = 'CIF must be 9-10 digits';
        accountInput.maxLength = 20; // 16 digits + 4 spaces
        accountConfirmInput.maxLength = 19; // 16 digits + 3 spaces
        accountInput.disabled = false;
        accountConfirmInput.disabled = false;
      } else if (bankType === 'INDUSIND') {
        accountHint.textContent = 'Account number must be 12 digits';
        cifHint.textContent = 'CIF must be 8 digits';
        accountInput.maxLength = 15; // 12 digits + 3 spaces
        accountConfirmInput.maxLength = 14; // 12 digits + 2 spaces
        accountInput.disabled = false;
        accountConfirmInput.disabled = false;
      } else {
        accountHint.textContent = '';
        cifHint.textContent = '';
        accountInput.disabled = true;
        accountConfirmInput.disabled = true;
      }
    });

    // Handle Account Number input formatting
    accountInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\s/g, '');
      value = value.replace(/[^0-9]/g, '');
      
      const bankType = bankTypeSelect.value;
      const maxLength = bankType === 'UBGB' ? 16 : 12;
      
      // Limit the length based on bank type
      value = value.substring(0, maxLength);
      
      // Format based on bank type
      if (value.length > 0) {
        if (bankType === 'UBGB') {
          // Format as XXXX XXXX XXXX XXXX for UBGB
          const parts = [];
          for (let i = 0; i < value.length; i += 4) {
            parts.push(value.substring(i, i + 4));
          }
          value = parts.join(' ');
        } else {
          // Format as XXX XXX XXX XXX for Indusind
          value = value.match(/.{1,3}/g).join(' ');
        }
      }
      
      e.target.value = value;
    });

    // Handle Account Number confirmation formatting
    accountConfirmInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\s/g, '');
      value = value.replace(/[^0-9]/g, '');
      
      const bankType = bankTypeSelect.value;
      const maxLength = bankType === 'UBGB' ? 16 : 12;
      
      // Limit the length based on bank type
      value = value.substring(0, maxLength);
      
      // Format based on bank type
      if (value.length > 0) {
        if (bankType === 'UBGB') {
          // Format as XXXX XXXX XXXX XXXX for UBGB
          const parts = [];
          for (let i = 0; i < value.length; i += 4) {
            parts.push(value.substring(i, i + 4));
          }
          value = parts.join(' ');
        } else {
          // Format as XXXX XXXX XXXX for Indusind
          value = value.match(/.{1,4}/g).join(' ');
        }
      }
      
      e.target.value = value;

      // Check if account numbers match
      const accountNumber = accountInput.value.replace(/\s/g, '');
      const confirmNumber = value.replace(/\s/g, '');
      const errorElement = modal.querySelector('.account-confirm-error');
      
      if (confirmNumber && accountNumber !== confirmNumber) {
        errorElement.textContent = 'Account numbers do not match';
        errorElement.style.display = 'block';
      } else {
        errorElement.style.display = 'none';
      }
    });

    // Handle Mobile Number input formatting
    const mobileInput = modal.querySelector('#createMobile');
    const mobileConfirmInput = modal.querySelector('#createMobileConfirm');

    mobileInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\s/g, '');
      value = value.replace(/[^0-9]/g, '');
      
      // Format as XXXXX XXXXX
      if (value.length > 0) {
        value = value.match(/.{1,5}/g).join(' ');
      }
      
      e.target.value = value;
    });

    mobileConfirmInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\s/g, '');
      value = value.replace(/[^0-9]/g, '');
      
      // Format as XXXX XXXX XX
      if (value.length > 0) {
        value = value.match(/.{1,4}/g).join(' ');
      }
      
      e.target.value = value;

      // Check if mobile numbers match
      const mobileNumber = mobileInput.value.replace(/\s/g, '');
      const confirmNumber = value.replace(/\s/g, '');
      const errorElement = modal.querySelector('.mobile-confirm-error');
      
      if (confirmNumber && mobileNumber !== confirmNumber) {
        errorElement.textContent = 'Mobile numbers do not match';
        errorElement.style.display = 'block';
      } else {
        errorElement.style.display = 'none';
      }
    });

    // Handle Aadhar input
    const aadharInput = modal.querySelector('#createAadharNumber');
    const aadharError = modal.querySelector('.aadhar-error');

    aadharInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\s/g, '');
      value = value.replace(/[^0-9]/g, '');
      
      // Format as XXXX XXXX XXXX
      if (value.length > 0) {
        value = value.match(/.{1,4}/g).join(' ');
      }
      
      e.target.value = value;

      // Validate Aadhar
      const cleanValue = value.replace(/\s/g, '');
      if (cleanValue.length === 12) {
        if (!/^[2-9][0-9]{11}$/.test(cleanValue)) {
          aadharError.textContent = '❌ Invalid Format: Must be 12 digits starting from 2-9';
          aadharError.style.display = 'block';
        } else if (!validateVerhoeff(cleanValue)) {
          aadharError.textContent = '❌ Invalid Aadhar Number (checksum failed)';
          aadharError.style.display = 'block';
        } else {
          aadharError.textContent = '✅ Valid Aadhar Number';
          aadharError.style.color = 'green';
          aadharError.style.display = 'block';
        }
      } else {
        aadharError.style.display = 'none';
      }
    });

    // Handle close button
    modal.querySelector('.close-btn').addEventListener('click', () => {
      modal.remove();
    });

    // Handle cancel button
    modal.querySelector('#cancelCreate').addEventListener('click', () => {
      modal.remove();
    });

    // Handle save button
    modal.querySelector('#saveCreate').addEventListener('click', () => {
      const form = document.getElementById('createForm');
      const bankType = form.querySelector('#createBankType').value;
      const accountNumber = form.querySelector('#createAccountNumber').value.trim().replace(/\s/g, '');
      const accountNumberConfirm = form.querySelector('#createAccountNumberConfirm').value.trim().replace(/\s/g, '');
      const cifId = form.querySelector('#createCifId').value.trim().replace(/\s/g, '');
      const aadharNumber = form.querySelector('#createAadharNumber').value.trim().replace(/\s/g, '');
      const mobileNumber = form.querySelector('#createMobile').value.trim().replace(/\s/g, '');
      const mobileNumberConfirm = form.querySelector('#createMobileConfirm').value.trim().replace(/\s/g, '');

      // Validate bank type
      if (!bankType) {
        showNotification('Please select bank type', 'error');
        return;
      }

      // Validate account numbers match
      if (accountNumber !== accountNumberConfirm) {
        showNotification('Account numbers do not match', 'error');
        return;
      }

      // Validate account number length
      if (bankType === 'UBGB' && accountNumber.length !== 16 && accountNumber.length !== 14) {
        showNotification('UBGB account number must be 16 digits', 'error');
        return;
      } else if (bankType === 'INDUSIND' && accountNumber.length !== 12) {
        showNotification('Indusind account number must be 12 digits', 'error');
        return;
      }

      // Validate CIF ID if provided
      let finalCifId = '';
      if (cifId) {
        if (bankType === 'INDUSIND' && cifId.length !== 8) {
          showNotification('Indusind CIF ID must be 8 digits', 'error');
          return;
        } else if (bankType === 'UBGB' && (cifId.length < 9 || cifId.length > 10)) {
          showNotification('UBGB CIF ID must be 9-10 digits', 'error');
          return;
        }
        finalCifId = cifId;
      } else {
        finalCifId = bankType === 'UBGB' ? '**********' : '********';
      }

      // Validate mobile numbers match if provided
      if (mobileNumber && mobileNumberConfirm && mobileNumber !== mobileNumberConfirm) {
        showNotification('Mobile numbers do not match', 'error');
        return;
      }

      // Validate mobile number length if provided
      if (mobileNumber && mobileNumber.length !== 10) {
        showNotification('Mobile number must be 10 digits', 'error');
        return;
      }

      const newData = {
        id: Date.now().toString(),
        fullName: form.querySelector('#createFullName').value.trim().toUpperCase(),
        fsName: form.querySelector('#createFsName').value.trim().toUpperCase(),
        cifId: finalCifId,
        accountNumber: accountNumber,
        aadharNumber: aadharNumber,
        mobile: mobileNumber,
        bankType: bankType,
        timestamp: Date.now()
      };

      // Validate required fields
      if (!newData.fullName || !newData.accountNumber) {
        showNotification('Full Name and Account Number are required', 'error');
        return;
      }

      // Check if account number already exists
      const existingEntry = allDataEntries.find(e => e.accountNumber === newData.accountNumber);
      if (existingEntry) {
        showNotification('Account number already exists', 'error');
        return;
      }

      // Save new entry
      chrome.storage.local.get(['allData'], (result) => {
        const allData = result.allData || [];
        allData.push(newData);
        chrome.storage.local.set({ allData: allData }, () => {
          allDataEntries = allData;
          displayData();
          showNotification('New profile created successfully!');
          modal.remove();
        });
      });
    });
  }

  // Update event delegation for button clicks
  document.addEventListener('click', function (e) {
    const button = e.target.closest('button');
    if (!button) return;

    const dataItem = button.closest('.data-item');
    const action = button.dataset.action;

    if (action === 'create') {
      showCreateProfileModal();
      return;
    }

    if (!dataItem) return;

    const id = dataItem.dataset.id;
    const entry = allDataEntries.find(e => e.id === id);

    if (!entry) return;

    switch (action) {
      case 'copy':
        copyData(id);
        break;
      case 'edit':
        editData(id);
        break;
      case 'passbook':
        showPassbook(entry);
        break;
      case 'passbook2':
        showPassbook(entry, 'passbook2');
        break;
      case 'delete':
        deleteData(id);
        break;
      case 'Indusind':
        showIndusindPopup(entry);
        break;
      case 'Indusind2':
        showIndusind2Popup(entry);
        break;
    }
  });

  function copyData(id) {
    const entry = allDataEntries.find(e => e.id === id);
    if (entry) {
      const fieldOrder = [
        { key: 'fullName', label: 'Full Name' },
        { key: 'fsName', label: 'Father/Hus Name' },
        { key: 'cifId', label: 'CIF ID' },
        { key: 'accountNumber', label: 'Account Number' },
        { key: 'aadharNumber', label: 'Aadhar Number' },
        { key: 'mobile', label: 'Mobile Number' }
      ];
      const text = fieldOrder.map(f =>
        `${f.label}: ${entry[f.key] || 'Not provided'}`
      ).join('\n');
      navigator.clipboard.writeText(text).then(() => {
        showNotification('Data copied to clipboard!');
      }).catch(() => {
        showNotification('Failed to copy data', 'error');
      });
    }
  }

  function editData(id) {
    const entry = allDataEntries.find(e => e.id === id);
    if (!entry) return;

    // Create modal HTML
    const modalHTML = `
      <div class="edit-modal" id="editModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3>Edit Data</h3>
            <button class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <form id="editForm">
              <div class="form-group">
                <label for="editFullName">Full Name</label>
                <input type="text" id="editFullName" value="${entry.fullName || ''}" required>
              </div>
              <div class="form-group">
                <label for="editFsName">Father/Husband Name</label>
                <input type="text" id="editFsName" value="${entry.fsName || ''}">
              </div>
              <div class="form-group">
                <label for="editCifId">CIF ID</label>
                <input type="text" id="editCifId" value="${entry.cifId || ''}">
              </div>
              <div class="form-group">
                <label for="editAccountNumber">Account Number</label>
                <input type="text" id="editAccountNumber" value="${entry.accountNumber || ''}">
              </div>
              <div class="form-group">
                <label for="editAadharNumber">Aadhar Number</label>
                <input type="text" id="editAadharNumber" value="${formatAadharNumber(entry.aadharNumber) || ''}" 
                       pattern="[0-9]{4} [0-9]{4} [0-9]{4}" 
                       placeholder="XXXX XXXX XXXX"
                       oninput="this.value = this.value.replace(/[^0-9]/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').substring(0, 14)">
              </div>
              <div class="form-group">
                <label for="editMobile">Mobile Number</label>
                <input type="text" id="editMobile" value="${entry.mobile || ''}">
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-cancel" id="cancelEdit">Cancel</button>
            <button class="btn btn-save" id="saveEdit">Save Changes</button>
          </div>
        </div>
      </div>
    `;

    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    const modal = document.getElementById('editModal');

    // Handle close button
    modal.querySelector('.close-btn').addEventListener('click', () => {
      modal.remove();
    });

    // Handle cancel button
    modal.querySelector('#cancelEdit').addEventListener('click', () => {
      modal.remove();
    });

    // Handle save button
    modal.querySelector('#saveEdit').addEventListener('click', () => {
      const form = document.getElementById('editForm');
      const newData = {
        fullName: form.querySelector('#editFullName').value.trim(),
        fsName: form.querySelector('#editFsName').value.trim(),
        cifId: form.querySelector('#editCifId').value.trim(),
        accountNumber: form.querySelector('#editAccountNumber').value.trim(),
        aadharNumber: formatAadharNumber(form.querySelector('#editAadharNumber').value.trim()),
        mobile: form.querySelector('#editMobile').value.trim()
      };

      // Validate required fields
      if (!newData.fullName) {
        showNotification('Full Name is required', 'error');
        return;
      }

      // Check if any changes were made
      const hasChanges = Object.keys(newData).some(key => newData[key] !== entry[key]);
      if (!hasChanges) {
        showNotification('No changes made');
        modal.remove();
        return;
      }

      // Send update to background script
      chrome.runtime.sendMessage({
        type: 'UPDATE_DATA',
        data: {
          id: entry.id,
          updatedData: newData
        }
      }, (response) => {
        if (response && response.success) {
          // Update local data
          const index = allDataEntries.findIndex(e => e.id === id);
          if (index !== -1) {
            allDataEntries[index] = { ...allDataEntries[index], ...newData };
            displayData();
            showNotification('Data updated successfully!');
          }
        } else {
          showNotification('Failed to update data', 'error');
        }
        modal.remove();
      });
    });
  }

  function deleteData(id) {
    const entry = allDataEntries.find(e => e.id === id);
    if (!entry) return;

    // Create confirmation modal
    const modalHTML = `
      <div class="edit-modal" id="deleteModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3>Confirm Delete</h3>
            <button class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <p>Are you sure you want to delete this entry?</p>
            <div class="delete-preview">
              <strong>Full Name:</strong> ${entry.fullName || 'Not provided'}<br>
              <strong>Account Number:</strong> ${entry.accountNumber || 'Not provided'}
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-cancel" id="cancelDelete">Cancel</button>
            <button class="btn btn-delete" id="confirmDelete">Delete</button>
          </div>
        </div>
      </div>
    `;

    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    const modal = document.getElementById('deleteModal');

    // Handle close button
    modal.querySelector('.close-btn').addEventListener('click', () => {
      modal.remove();
    });

    // Handle cancel button
    modal.querySelector('#cancelDelete').addEventListener('click', () => {
      modal.remove();
    });

    // Handle confirm delete button
    modal.querySelector('#confirmDelete').addEventListener('click', () => {
      chrome.storage.local.get(['allData'], (result) => {
        const allData = result.allData || [];
        const updatedData = allData.filter(e => e.id !== id);

        chrome.storage.local.set({ allData: updatedData }, () => {
          allDataEntries = updatedData;
          displayData();
          showNotification('Entry deleted successfully!');
          modal.remove();
        });
      });
    });
  }

  function showPassbook(entry, type = 'passbook') {
    if (!entry || !entry.accountNumber) {
      showNotification('Account number not available', 'error');
      return;
    }

    // Save the current entry to localStorage as backup
    try {
      const currentData = JSON.parse(localStorage.getItem('allData') || '[]');
      const existingIndex = currentData.findIndex(e => e.accountNumber === entry.accountNumber);
      if (existingIndex !== -1) {
        currentData[existingIndex] = entry;
      } else {
        currentData.push(entry);
      }
      localStorage.setItem('allData', JSON.stringify(currentData));
    } catch (e) {
      console.error('Error saving to localStorage:', e);
    }

    // Redirect to appropriate passbook page based on type
    const page = type === 'passbook2' ? 'passbook.html' : 'test.html';
    window.location.href = `${page}?account=${entry.accountNumber}`;
  }

  function showIndusindPopup(entry) {
    const modalHTML = `
      <div class="edit-modal" id="indusindModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3>Select BC</h3>
            <button class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <div class="bc-options">
              <button class="btn btn-bc" data-bc="manju">Continue with Manju</button>
              <button class="btn btn-bc" data-bc="prem">Continue with Prem</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    const modal = document.getElementById('indusindModal');

    modal.querySelector('.close-btn').addEventListener('click', () => {
      modal.remove();
    });

    modal.querySelectorAll('.btn-bc').forEach(button => {
      button.addEventListener('click', () => {
        const bc = button.dataset.bc;
        const bcData = {
          manju: {
            merchantId: 'I00E5699',
            branch: 'R3:04',
            bcName: 'MANJU KUMARI'
          },
          prem: {
            merchantId: 'I0042997',
            branch: 'PURNEA-C7:01',
            bcName: 'PREMANAND PRABHAKAR'
          }
        };

        const selectedData = {
          ...entry,
          ...bcData[bc]
        };

        // Save to localStorage for indusind.html to access
        localStorage.setItem('indusindData', JSON.stringify(selectedData));

        // Redirect to indusind.html with account number
        window.location.href = `indusind.html?account=${entry.accountNumber}`;

        modal.remove();
      });
    });
  }

  function showIndusind2Popup(entry) {
    const modalHTML = `
      <div class="edit-modal" id="indusind2Modal">
        <div class="modal-content">
          <div class="modal-header">
            <h3>Select BC</h3>
            <button class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <div class="bc-options">
              <button class="btn btn-bc" data-bc="manju">Continue with Manju</button>
              <button class="btn btn-bc" data-bc="prem">Continue with Prem</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    const modal = document.getElementById('indusind2Modal');

    modal.querySelector('.close-btn').addEventListener('click', () => {
      modal.remove();
    });

    modal.querySelectorAll('.btn-bc').forEach(button => {
      button.addEventListener('click', () => {
        const bc = button.dataset.bc;
        const bcData = {
          manju: {
            merchantId: 'I00E5699',
            branch: 'R3:04',
            bcName: 'MANJU KUMARI'
          },
          prem: {
            merchantId: 'I0042997',
            branch: 'PURNEA-C7:01',
            bcName: 'PREMANAND PRABHAKAR'
          }
        };

        const selectedData = {
          ...entry,
          ...bcData[bc]
        };

        // Save to localStorage for indusind2.html to access
        localStorage.setItem('indusind2Data', JSON.stringify(selectedData));

        // Redirect to indusind2.html with account number
        window.location.href = `indusind2.html?account=${entry.accountNumber}`;

        modal.remove();
      });
    });
  }

  function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    setTimeout(() => {
      notification.classList.remove('show');
    }, 3000);
  }

  // Initial load
  loadData();
  setInterval(loadData, 30000);
});

