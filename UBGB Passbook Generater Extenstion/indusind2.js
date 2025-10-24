document.addEventListener('DOMContentLoaded', function() {
    let allDataEntries = [];

    // Get account number from URL if present
    const urlParams = new URLSearchParams(window.location.search);
    const accountNumber = urlParams.get('account');

    // Format Aadhar number as XXXX XXXX XXXX
    function formatAadharNumber(number) {
        if (!number) return '';
        const clean = number.replace(/[\s-]/g, '');
        return clean.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
    }

    function loadData() {
        if (chrome && chrome.storage && chrome.storage.local) {
            chrome.storage.local.get(['allData'], (result) => {
                allDataEntries = result.allData || [];
                if (accountNumber) {
                    // Find entry for specific account number
                    const entry = allDataEntries.find(entry => entry.accountNumber === accountNumber);
                    if (entry) {
                        // Get the BC data from localStorage
                        const indusind2Data = JSON.parse(localStorage.getItem('indusind2Data') || '{}');
                        if (Object.keys(indusind2Data).length > 0) {
                            // Merge the data and ensure BC name is from indusind2Data
                            const mergedData = {
                                ...entry,
                                merchantId: indusind2Data.merchantId,
                                branch: indusind2Data.branch,
                                bcName: indusind2Data.bcName // Ensure BC name is from indusind2Data
                            };
                            generateAndDownloadDocx(mergedData);
                        }
                    }
                }
            });
        }
    }

    async function generateAndDownloadDocx(entry) {
        try {
            const response = await fetch('libs/INDUS.docx');
            const blob = await response.blob();
            const arrayBuffer = await blob.arrayBuffer();

            const zip = new PizZip(arrayBuffer);
            const doc = new docxtemplater();
            doc.loadZip(zip);

            // Format CIF ID to be exactly 8 digits
            let cifId = entry.cifId;
            if (!cifId || cifId.trim() === '' || cifId.trim() === 'NOT PROVIDED' || cifId.trim() === 'undefined' || cifId.trim() === 'null') {
                cifId = '********';
            } else {
                cifId = cifId.trim().padStart(8, '0').slice(0, 8);
            }

            // Prepare template data with proper variable names
            const templateData = {
                NAME: entry.fullName ? entry.fullName.trim().toUpperCase() : '',
                FSNAME: entry.fsName ? entry.fsName.trim().toUpperCase() : '',
                CIFID: cifId,
                ACNUMBER: entry.accountNumber ? entry.accountNumber.trim() : '',
                AADHAR: entry.aadharNumber ? formatAadharNumber(entry.aadharNumber).trim() : '',
                CUSMOBILE: entry.mobile ? entry.mobile.trim() : '',
                MERCID: entry.merchantId || '',
                BRANCH: entry.bcName === 'MANJU KUMARI' ? 'BRANCH : R3:04' : 'PURNEA-C7:01',
                BCNAME: entry.bcName || 'PREMANAND PRABHAKAR'
            };

            // Set options for docxtemplater
            doc.setOptions({
                delimiters: {
                    start: '{{',
                    end: '}}'
                },
                paragraphLoop: true,
                nullGetter: () => ''
            });

            // Set the data
            doc.setData(templateData);

            // Render the document
            doc.render();

            // Generate the document
            const out = doc.getZip().generate({
                type: 'blob',
                mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            });

            // Download the file
            const filename = `INDUS_${entry.accountNumber || entry.id}.docx`;
            const link = document.createElement('a');
            link.href = URL.createObjectURL(out);
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);

            // Close the window after download starts
            setTimeout(() => {
                window.close();
            }, 1000);

        } catch (error) {
            console.error('Error generating document:', error);
        }
    }

    // Start the process
    loadData();
}); 