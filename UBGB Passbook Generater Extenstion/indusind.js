// IndusInd passbook generation functionality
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
            : '********';

        // Update the content
        const nameContent = document.querySelector('.NAME-FATH-HUS');
        if (nameContent) {
            nameContent.innerHTML = `
                NAME :- ${(data.fullName || '').toUpperCase()}<br />
                FATH/HUS :- ${(data.fsName || '').toUpperCase()}<br />
                ACCOUNT NO :- ${(data.accountNumber || '').toUpperCase()}<br />
                IFSC CODE :- INDB0000447<br />
                CIF ID :- ${cifId}<br />
                AADHAAR NO :- ${formatAadharNumber(data.aadharNumber) || ''}<br />
                CUS MOBILE NO :- ${formatMobileNumber(data.mobile) || ''}<br />
                BC NAME :- ${data.bcName || 'PREMANAND PRABHAKAR'}
            `;
        }

        // Update merchant ID and branch with different formats for Manju and Prem
        const merchantContent = document.querySelector('.MERCHANT-ID');
        if (merchantContent) {
            if (data.bcName === 'MANJU KUMARI') {
                merchantContent.innerHTML = `MERCHANT ID : ${data.merchantId || 'I00E5699'}<br />BRANCH : R3:04`;
            } else {
                merchantContent.innerHTML = `MERCHANT ID : ${data.merchantId || 'I0042997'}<br />PURNEA-C7:01`;
            }
        }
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

    if (printButton) {
        printButton.addEventListener('click', printPassbook);
    }

    if (backButton) {
        backButton.addEventListener('click', goBack);
    }

    // Get account number from URL
    const urlParams = new URLSearchParams(window.location.search);
    const accountNumber = urlParams.get('account');

    if (!accountNumber) {
        // If no account number provided, redirect back to data.html
        window.location.href = 'data.html';
        return;
    }

    // Try to get data from chrome.storage.local first
    if (chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['allData'], (result) => {
            const allData = result.allData || [];
            const entry = allData.find(e => e.accountNumber === accountNumber);
            if (entry) {
                // Get the BC data from localStorage
                const indusindData = JSON.parse(localStorage.getItem('indusindData') || '{}');
                if (Object.keys(indusindData).length > 0) {
                    generatePassbookContent(indusindData);
                } else {
                    window.location.href = 'data.html';
                }
            } else {
                window.location.href = 'data.html';
            }
        });
    } else {
        // If chrome.storage is not available, try localStorage
        const localData = JSON.parse(localStorage.getItem('allData') || '[]');
        const localEntry = localData.find(e => e.accountNumber === accountNumber);
        if (localEntry) {
            const indusindData = JSON.parse(localStorage.getItem('indusindData') || '{}');
            if (Object.keys(indusindData).length > 0) {
                generatePassbookContent(indusindData);
            } else {
                window.location.href = 'data.html';
            }
        } else {
            window.location.href = 'data.html';
        }
    }
}); 