// Passbook generation functionality
document.addEventListener('DOMContentLoaded', function() {
    // Format Aadhar number as XXXX XXXX XXXX
    function formatAadharNumber(number) {
        if (!number) return '';
        const clean = number.replace(/[\s-]/g, '');
        return clean.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
    }

    // Format mobile number as XXXXXXXXXX
    function formatMobileNumber(number) {
        if (!number) return '';
        const clean = number.replace(/[\s-]/g, '');
        return clean.padStart(10, 'X');
    }

    // Function to generate passbook content
    function generatePassbookContent(data) {
        // Check if CIF ID is blank, NOT PROVIDED, or undefined
        const cifId = (data.cifId && data.cifId.trim() !== '' && data.cifId.trim() !== 'NOT PROVIDED' && data.cifId.trim() !== 'undefined' && data.cifId.trim() !== 'null') 
            ? data.cifId.toUpperCase() 
            : '**********';

        return `
            NAME :- ${(data.fullName || '').toUpperCase()} <br />
            FATH/HUS :- ${(data.fsName || '').toUpperCase()} <br />
            CIF ID :- ${cifId} <br />
            ACCOUNT NUMBER :- ${(data.accountNumber || '').toUpperCase()} <br />
            IFSC CODE :- PUNB0MBGB06 <br />
            AADHAAR NUMBER :- ${formatAadharNumber(data.aadharNumber) || ''} <br />
            MOBILE NUMBER :- ${formatMobileNumber(data.mobile) || ''}
        `;
    }

    // Function to handle passbook generation
    function handlePassbookGeneration(data) {
        const passbookContent = document.querySelector('.NAME-FATH-HUS-CIF-ID');
        if (passbookContent) {
            passbookContent.innerHTML = generatePassbookContent(data);
        }
        document.getElementById('passbookContainer').style.display = 'block';
        document.getElementById('accountForm').style.display = 'none';
    }

    // Function to print passbook
    function printPassbook() {
        window.print();
    }

    // Function to go back to main page
    function goBack() {
        window.location.href = 'data.html';
    }

    // Add event listeners for buttons
    const printButton = document.getElementById('printBtn');
    const backButton = document.getElementById('backBtn');
    const submitButton = document.getElementById('submitAccount');
    const accountInput = document.getElementById('accountInput');

    if (printButton) {
        printButton.addEventListener('click', printPassbook);
    }

    if (backButton) {
        backButton.addEventListener('click', goBack);
    }

    if (submitButton) {
        submitButton.addEventListener('click', () => {
            const accountNumber = accountInput.value.trim();
            if (!accountNumber) {
                alert('Please enter an account number');
                return;
            }
            window.location.href = `passbook.html?account=${accountNumber}`;
        });
    }

    // Get account number from URL
    const urlParams = new URLSearchParams(window.location.search);
    const accountNumber = urlParams.get('account');

    if (!accountNumber) {
        // Show account form if no account number provided
        document.getElementById('accountForm').style.display = 'block';
        document.getElementById('passbookContainer').style.display = 'none';
        return;
    }

    // Try to get data from chrome.storage.local
    if (chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['allData'], (result) => {
            const allData = result.allData || [];
            const entry = allData.find(e => e.accountNumber === accountNumber);
            if (entry) {
                handlePassbookGeneration(entry);
            } else {
                // If not found in storage, try to get from localStorage
                const localData = JSON.parse(localStorage.getItem('allData') || '[]');
                const localEntry = localData.find(e => e.accountNumber === accountNumber);
                if (localEntry) {
                    handlePassbookGeneration(localEntry);
                } else {
                    // Show error and account form
                    document.getElementById('accountForm').style.display = 'block';
                    document.getElementById('passbookContainer').style.display = 'none';
                    alert('No data found for this account number. Please try again.');
                }
            }
        });
    } else {
        // If chrome.storage is not available, try localStorage
        const localData = JSON.parse(localStorage.getItem('allData') || '[]');
        const localEntry = localData.find(e => e.accountNumber === accountNumber);
        if (localEntry) {
            handlePassbookGeneration(localEntry);
        } else {
            // Show error and account form
            document.getElementById('accountForm').style.display = 'block';
            document.getElementById('passbookContainer').style.display = 'none';
            alert('No data found for this account number. Please try again.');
        }
    }

    // Listen for messages from data.js
    if (chrome && chrome.runtime && chrome.runtime.onMessage) {
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            if (message.action === 'updatePassbook') {
                handlePassbookGeneration(message.data);
            }
        });
    }
});
