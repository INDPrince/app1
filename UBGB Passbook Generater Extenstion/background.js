chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'COLLECT_DATA') {
    // Store collected data
    const timestamp = new Date().toISOString();
    const dataEntry = {
      ...message.data,
      timestamp,
      id: Date.now().toString()
    };

    // Get today's date for filtering
    const today = new Date().toDateString();

    // Store in both all data and today's data
    chrome.storage.local.get(['allData', 'todayData'], (result) => {
      const allData = result.allData || [];
      const todayData = result.todayData || [];

      // Add to all data
      allData.unshift(dataEntry);

      // Add to today's data if it's from today
      const entryDate = new Date(timestamp).toDateString();
      if (entryDate === today) {
        todayData.unshift(dataEntry);
      }

      chrome.storage.local.set({
        allData,
        todayData
      }, () => {
        // Set badge to show success only if we have a valid tab ID
        if (sender && sender.tab && sender.tab.id) {
          chrome.action.setBadgeText({ 
            text: '✓', 
            tabId: sender.tab.id 
          });
          chrome.action.setBadgeBackgroundColor({ 
            color: '#4CAF50', 
            tabId: sender.tab.id 
          });

          // Clear badge after 3 seconds
          setTimeout(() => {
            chrome.action.setBadgeText({ 
              text: '', 
              tabId: sender.tab.id 
            });
          }, 3000);
        }

        sendResponse({ success: true });
      });
    });

    return true; // Keep message channel open for async response
  }

  if (message.type === 'UPDATE_DATA') {
    const { id, updatedData } = message.data;
    
    chrome.storage.local.get(['allData', 'todayData'], (result) => {
      const allData = result.allData || [];
      const todayData = result.todayData || [];

      // Update in all data
      const allIndex = allData.findIndex(item => item.id === id);
      if (allIndex !== -1) {
        allData[allIndex] = { ...allData[allIndex], ...updatedData };
      }

      // Update in today's data
      const todayIndex = todayData.findIndex(item => item.id === id);
      if (todayIndex !== -1) {
        todayData[todayIndex] = { ...todayData[todayIndex], ...updatedData };
      }

      chrome.storage.local.set({ allData, todayData }, () => {
        sendResponse({ success: true });
      });
    });

    return true;
  }
});

// Clean up today's data at midnight
chrome.alarms.create('cleanupTodayData', { 
  when: getNextMidnight(),
  periodInMinutes: 24 * 60 // Repeat every 24 hours
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'cleanupTodayData') {
    chrome.storage.local.set({ todayData: [] });
  }
});

function getNextMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime();
}