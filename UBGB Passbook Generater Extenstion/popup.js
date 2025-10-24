class DataCollectorPopup {
  constructor() {
    this.collectBtn = document.getElementById('collectBtn');
    this.viewDataBtn = document.getElementById('viewDataBtn');
    this.loading = document.getElementById('loading');
    this.notification = document.getElementById('notification');

    this.init();
  }

  init() {
    this.attachEventListeners();
  }

  attachEventListeners() {
    this.collectBtn.addEventListener('click', () => this.collectData());
    this.viewDataBtn.addEventListener('click', () => this.openDataView());
  }

  async collectData() {
    try {
      // Check if we're on the correct domain
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab.url.includes('fi.rrbubgb.in')) {
        this.showNotification('Please visit fi.rrbubgb.in to collect data', 'error');
        return;
      }

      this.setLoading(true);

      const [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        function: collectDataFromPage
      });

      if (result && result.result && result.result.success) {
        const d = result.result.data;
        // Add timestamp and id to the data
        const dataWithId = {
          ...d,
          timestamp: Date.now(),
          id: `entry_${Date.now()}`
        };

        alert(
          `Full Name: ${d.fullName}\n` +
          `Father/Husband Name: ${d.fsName}\n` +
          `CIF Id: ${d.cifId}\n` +
          `Account Number: ${d.accountNumber}\n` +
          `Aadhar Number: ${d.aadharNumber}\n` +
          `Mobile Number: ${d.mobile}`
        );

        // Send data to background script and wait for response
        const response = await new Promise((resolve) => {
          chrome.runtime.sendMessage({
            type: 'COLLECT_DATA',
            data: dataWithId
          }, (response) => {
            resolve(response);
          });
        });

        if (response && response.success) {
          this.showNotification('Data collected successfully!');
        } else {
          this.showNotification('Failed to save data', 'error');
        }
      } else {
        this.showNotification(result && result.result && result.result.error || 'Failed to collect data', 'error');
      }

    } catch (error) {
      console.error('Collection error:', error);
      this.showNotification('Error collecting data', 'error');
    } finally {
      this.setLoading(false);
    }
  }

  openDataView() {
    const url = chrome.runtime.getURL('data.html');
    chrome.tabs.create({ url });
  }

  setLoading(isLoading) {
    this.collectBtn.disabled = isLoading;
    this.loading.classList.toggle('show', isLoading);
    
    if (isLoading) {
      this.collectBtn.textContent = 'Collecting...';
    } else {
      this.collectBtn.textContent = 'Collect Data';
    }
  }

  showNotification(message, type = 'success') {
    this.notification.textContent = message;
    this.notification.className = `notification ${type} show`;

    setTimeout(() => {
      this.notification.classList.remove('show');
    }, 3000);
  }
}

// Initialize the popup when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  new DataCollectorPopup();
});

function collectDataFromPage() {
  try {
    const getValue = (id) => {
      const element = document.getElementById(id);
      return element ? element.value.trim() : '';
    };

    const getSpanText = (id) => {
      const element = document.getElementById(id);
      return element ? element.innerText.trim() : '';
    };

    // Collect all the required fields
    const firstName = getValue('FirstName');
    const lastName = getValue('LastName');
    const fsName = getValue('FSName');
    const mobile = getValue('MobileNo');
    const uid1 = getValue('UIDBlock1');
    const uid2 = getValue('UIDBlock2');
    const uid3 = getValue('UIDBlock3');
    const cif = getSpanText('AccOpenRespCIFID');
    const accNumber = getSpanText('AccOpenRespAccountNumber');

    // Validate required fields
    if (!firstName || !lastName) {
      return { success: false, error: 'First Name and Last Name are required' };
    }

    const data = {
      fullName: `${firstName} ${lastName}`.trim(),
      firstName,
      lastName,
      fsName,
      mobile,
      aadharNumber: `${uid1} ${uid2} ${uid3}`.trim(),
      uid1,
      uid2,
      uid3,
      cifId: (cif && cif.trim() !== '' && cif.trim() !== 'NOT PROVIDED' && cif.trim() !== 'undefined' && cif.trim() !== 'null') ? cif.trim() : '**********',
      accountNumber: accNumber
    };

    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

let allDataEntries = [];

document.addEventListener('DOMContentLoaded', function() {
  // All your code here, including loadData, displayData, etc.
});